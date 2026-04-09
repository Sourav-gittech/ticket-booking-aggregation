const mongoose = require("mongoose");

const movieManageModel = require("../models/movieManageModel");
const movieModel = require("../models/movieModel");
const theaterModel = require("../models/theaterModel");

const STATUS_CODE = require("../utils/statusCode");

class MovieManageController {

    async addMovieToTheater(req, res) {
        try {

            if (req.user.role != 'admin') {
                return res.status(STATUS_CODE.UNAUTHORISED).json({
                    success: false,
                    message: "Unauthorised access"
                })
            }

            const { theaterId, movieId, screenNumber, showTiming } = req.body;

            if (!theaterId || !movieId || !screenNumber || !showTiming) {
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

            if (theater.numberOfScreen < screenNumber) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'Invalid screen'
                });
            }

            const manageMovieObj = new movieManageModel({ theaterId, movieId, screenNumber, showTiming });
            const manageMovie = await manageMovieObj.save();

            return res.status(STATUS_CODE.OK).json({
                success: true,
                message: 'Movie added to theater successfully',
                data: manageMovie
            });
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async getTeaterDetailsByMovie(req, res) {
        try {
            const movieId = req.params.movieId;

            const theater = await movieManageModel.aggregate([
                {
                    $match: {
                        movieId: new mongoose.Types.ObjectId(movieId)
                    }
                },
                {
                    $lookup: {
                        from: "theaters",
                        localField: "thearerId",
                        foreignField: "_id",
                        as: "theaters"
                    }
                },
                {
                    $group: {
                        _id: "$movieId",
                        theater: { $push: "$$ROOT" }
                    }
                },
                {
                    $project: {
                        "theater.movieId": 0,
                        "theater.theaters":0
                    }
                }
            ])

            return res.status(STATUS_CODE.OK).json({
                success: true,
                message: 'Theater list with timing by movie Id',
                data: theater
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

module.exports = new MovieManageController();