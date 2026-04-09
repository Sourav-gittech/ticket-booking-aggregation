const mongoose = require("mongoose");

const theaterModel = require("../models/theaterModel");

const STATUS_CODE = require("../utils/statusCode");

class TheaterController {

    async addTheater(req, res) {
        try {

            if (req.user.role != 'admin') {
                return res.status(STATUS_CODE.UNAUTHORISED).json({
                    success: false,
                    message: "Unauthorised access"
                })
            }

            const { name, location, numberOfScreen, availableTicket } = req.body;

            if (!name || !location || !numberOfScreen || !availableTicket) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'All fields required'
                });
            }

            else {
                const existTheater = await theaterModel.findOne({ name });

                if (existTheater) {
                    return res.status(STATUS_CODE.BAD_GATEWAY).json({
                        success: false,
                        message: 'Theater already listed'
                    });
                }
                else {

                    const theaterObj = new theaterModel({ name, location, numberOfScreen, availableTicket });

                    const theater = await theaterObj.save();

                    return res.status(STATUS_CODE.CREATED).json({
                        success: true,
                        message: 'Theater added successfully',
                        data: theater
                    });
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


}

module.exports = new TheaterController();