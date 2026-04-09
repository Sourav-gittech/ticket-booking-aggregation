const mongoose = require('mongoose');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cloudinary = require("cloudinary").v2;

const userModel = require("../models/userModel");
const bookingModel = require("../models/bookingModel");
const otpModel = require("../models/otpModel");

const STATUS_CODE = require("../utils/statusCode");
const sendEmail = require("../utils/sendEmail");

class UserController {

    async registerUser(req, res) {
        try {
            let img, img_url;
            const { name, email, password } = req.body;

            if (!name || !email || !password) {
                return res.status(STATUS_CODE.BAD_GATEWAY).json({
                    success: false,
                    message: 'All fields are required'
                });
            }

            const existUser = await userModel.findOne({ email });

            if (existUser) {
                return res.status(STATUS_CODE.BAD_GATEWAY).json({
                    success: false,
                    message: 'User already exist'
                });
            }
            else {

                if (req.file) {
                    img = req.file.filename;
                    img_url = req.file.path;
                }

                const salt = bcrypt.genSaltSync(10);
                const hashPassword = bcrypt.hashSync(password, salt);

                const userObj = new userModel({ name, email, password: hashPassword, img, img_url });
                const user = await userObj.save();

                const otp = Math.floor(1000 + Math.random() * 9000);
                const otpObj = otpModel({ userId: user._id, otp });
                await otpObj.save();

                await sendEmail({ user, otp, type: "newRegister" });

                return res.status(STATUS_CODE.CREATED).json({
                    success: true,
                    message: 'User registered successfully. Please verify your mail',
                    data: user
                });
            }
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async verifyEmail(req, res) {
        try {
            const { email, otp } = req.body;

            if (!email || !otp) {
                return res.status(STATUS_CODE.BAD_GATEWAY).json({
                    success: false,
                    message: 'All fields are required'
                });
            }

            const existUser = await userModel.findOne({ email });

            if (!existUser) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }
            else {
                if (existUser.isVerified) {
                    return res.status(STATUS_CODE.BAD_GATEWAY).json({
                        success: false,
                        message: 'User already verified'
                    });
                }
                else {
                    const checkOTP = await otpModel.findOne({ userId: existUser._id, otp });

                    if (!checkOTP) {
                        return res.status(STATUS_CODE.BAD_GATEWAY).json({
                            success: false,
                            message: 'Invalid OTP'
                        });
                    }
                    else {
                        existUser.isVerified = true;
                        await existUser.save();

                        await otpModel.deleteMany({ userId: existUser._id });

                        return res.status(STATUS_CODE.OK).json({
                            success: true,
                            message: 'Email verified successfully'
                        });
                    }
                }
            }
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async loginUser(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(STATUS_CODE.BAD_GATEWAY).json({
                    success: false,
                    message: 'All fields are required'
                });
            }

            const existUser = await userModel.findOne({ email });

            if (!existUser) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'Invalid user ID'
                });
            }
            else {
                if (!existUser.isVerified) {
                    return res.status(STATUS_CODE.BAD_GATEWAY).json({
                        success: false,
                        message: 'Email not verified yet'
                    });
                }
                else {
                    const checkPassword = await bcrypt.compare(password, existUser.password);

                    if (!checkPassword) {
                        return res.status(STATUS_CODE.BAD_GATEWAY).json({
                            success: false,
                            message: 'Invalid password'
                        });
                    }
                    else {
                        const token = await jwt.sign({
                            id: existUser._id,
                            name: existUser.name,
                            email: existUser.email,
                            role: existUser.role
                        }, process.env.JWT_SECRET_KEY, { expiresIn: '1d' });

                        return res.status(STATUS_CODE.OK).json({
                            success: true,
                            message: 'Logged in successfully',
                            data: {
                                id: existUser._id,
                                name: existUser.name,
                                email: existUser.email,
                                role: existUser.role
                            },
                            token
                        });
                    }
                }
            }
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async fetchUserProfile(req, res) {
        try {
            const user = req.user;

            if (!user) {
                return res.status(STATUS_CODE.BAD_GATEWAY).json({
                    success: false,
                    message: 'Invalid user'
                });
            }

            const profile = await userModel.findOne({ email: user.email });

            if (!profile) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'No user available'
                });
            }
            else {
                return res.status(STATUS_CODE.OK).json({
                    success: true,
                    message: 'User profile details',
                    data: {
                        name: profile.name,
                        email: profile.email,
                        role: profile.role,
                        image: profile.img_url
                    }
                });
            }
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async updateProfileDetails(req, res) {
        try {
            let img, img_url, userObj;

            userObj = req.body;
            const userId = req.params.userId;

            if (!userId) {
                return res.status(STATUS_CODE.BAD_GATEWAY).json({
                    success: false,
                    message: 'Invalid user'
                });
            }

            const profile = await userModel.findById(userId);

            if (req.file) {
                img = req.file.filename;
                img_url = req.file.path;

                userObj = { ...userObj, img, img_url };

                await cloudinary.uploader.destroy(profile.img);
            }

            const updateUser = await userModel.findByIdAndUpdate(userId, userObj, { new: true });

            return res.status(STATUS_CODE.OK).json({
                success: true,
                message: "User updation successful"
            });
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async userWiseBookingDetails(req, res) {
        try {

            const user = req.user;

            const booking = await bookingModel.aggregate([
                {
                    $match: {
                        userId: new mongoose.Types.ObjectId(user.id)
                    }
                },
                {
                    $lookup: {
                        from: "movies",
                        localField: "movieId",
                        foreignField: "_id",
                        as: "movie_details"
                    }
                },
                {
                    $lookup: {
                        from: "theaters",
                        localField: "theaterId",
                        foreignField: "_id",
                        as: "theater_details"
                    }
                },
                {
                    $unwind: "$movie_details"
                },
                {
                    $unwind: "$theater_details"
                }
            ])

            await sendEmail({ user, data: booking, type: "bookingHistory" })

            return res.status(STATUS_CODE.OK).json({
                success: true,
                message: "Successfully booking details sent via email"
            });
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }
}

module.exports = new UserController();