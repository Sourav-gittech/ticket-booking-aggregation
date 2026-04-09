const mongoose = require('mongoose');

const movieModel = require("../models/movieModel");
const theaterModel = require("../models/theaterModel");
const bookingModel = require("./../models/bookingModel");
const movieManageModel = require("../models/movieManageModel");

const STATUS_CODE = require("../utils/statusCode");

class MovieController {

    async addBooking(req, res) {
        try {

            const user = req.user;

            if (user.role != 'user') {
                return res.status(STATUS_CODE.UNAUTHORISED).json({
                    success: false,
                    message: "Unauthorised access"
                })
            }

            const { movieId, theaterId, showTime, ticket } = req.body;

            if (!movieId || !theaterId || !showTime || !ticket) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'All fields are required'
                });
            }
            const theater = await theaterModel.findById(theaterId);

            if (!theater) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'Invalid theater details'
                });
            }

            const movie = await movieModel.findById(movieId);
            if (!movie) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'Invalid movie details'
                });
            }

            const movieBooking = await movieManageModel.findOne({ theaterId, movieId });

            if (!movieBooking) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'No movie available on the theater'
                });
            }

            if (!movieBooking.showTiming.includes(showTime)) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'Invalid slots'
                });
            }

            if (theater.availableTicket == 0) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'No ticket available'
                });
            }
            else if (theater.availableTicket < ticket) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'This amount of ticket is not available'
                });
            }
            else {
                const bookingObj = new bookingModel({ movieId, theaterId, userId: user.id, showTime, ticket });
                const booking = await bookingObj.save();

                theater.availableTicket = theater.availableTicket - ticket;
                await theater.save();

                return res.status(STATUS_CODE.CREATED).json({
                    success: true,
                    message: 'Ticket booked successfully',
                    data: booking
                })
            }

        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async cancelBooking(req, res) {
        try {
            const user = req.user;
            const bookingId = req.params.bookingId;

            if (user.role != 'user') {
                return res.status(STATUS_CODE.UNAUTHORISED).json({
                    success: false,
                    message: "Unauthorised access"
                })
            }

            const existingBooking = await bookingModel.findById(bookingId);

            if (!existingBooking) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: "Invalid booking detils"
                })
            }
            else {
                if (existingBooking.userId != user.id) {
                    return res.status(STATUS_CODE.UNAUTHORISED).json({
                        success: false,
                        message: "Unauthorised access"
                    })
                }
                else {
                    const theater = await theaterModel.findById(existingBooking.theaterId);

                    existingBooking.status = "cancelled";
                    await existingBooking.save();

                    theater.availableTicket = theater.availableTicket + existingBooking.ticket;
                    await theater.save();

                    return res.status(STATUS_CODE.OK).json({
                        success: true,
                        message: "Ticket cancellation successfull"
                    })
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

    async userWiseBookingHistory(req, res) {
        try {
            const userId = req.user.id;

            const bookingHistory = await bookingModel.aggregate([
                {
                    $match: { userId: new mongoose.Types.ObjectId(userId) }
                },
                {
                    $lookup: {
                        from: "movies",
                        foreignField: "_id",
                        localField: "movieId",
                        as: "movies"
                    }
                },
                {
                    $lookup: {
                        from: "theaters",
                        foreignField: "_id",
                        localField: "theaterId",
                        as: "theater"
                    }
                },
                {
                    $project: {
                        "userId": 0,
                        "movieId": 0,
                        "theaterId": 0
                    }
                }
            ])

            return res.status(STATUS_CODE.OK).json({
                success: true,
                message: "Booking history",
                data: bookingHistory
            })
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

}

module.exports = new MovieController();