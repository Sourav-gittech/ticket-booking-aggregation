const mongoose = require('mongoose');

const movieModel = require("../models/movieModel");
const theaterModel = require("../models/theaterModel");
const movieManageModel = require("../models/movieManageModel");

const STATUS_CODE = require("../utils/statusCode");

class MovieController {

    async addMovie(req, res) {
        try {

            if (req.user.role != 'admin') {
                return res.status(STATUS_CODE.UNAUTHORISED).json({
                    success: false,
                    message: "Unauthorised access"
                })
            }

            const { name, genre, language, duration, cast, director } = req.body;

            if (!name || !genre || !language || !duration || !cast || !director) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: 'All fields are required'
                });
            }

            const existingMovie = await movieModel.findOne({ name });

            if (existingMovie) {
                return res.status(STATUS_CODE.FORBIDDEN).json({
                    success: false,
                    message: 'Movie already available'
                })
            }
            else {
                const movieObj = new movieModel({ name, genre, language, duration, cast, director });

                const movie = await movieObj.save();

                return res.status(STATUS_CODE.CREATED).json({
                    success: true,
                    message: 'Movie added successfully',
                    data: movie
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

    async updateMovieDetails(req, res) {
        try {

            const movieId = req.params.movieId;

            if (req.user.role != 'admin') {
                return res.status(STATUS_CODE.UNAUTHORISED).json({
                    success: false,
                    message: "Unauthorised access"
                })
            }

            const { name } = req.body;

            if (name) {
                const existingName = await movieModel.findOne({ name });

                if (existingName) {
                    return res.status(STATUS_CODE.FORBIDDEN).json({
                        success: false,
                        message: 'Movie name already available'
                    })
                }
            }

            const updateMovie = await movieModel.findByIdAndUpdate(movieId, req.body, { new: true });

            return res.status(STATUS_CODE.OK).json({
                success: true,
                message: 'Movie updated successfully'
            })
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async deleteMovieDetails(req, res) {
        try {

            const movieId = req.params.movieId;

            if (req.user.role != 'admin') {
                return res.status(STATUS_CODE.UNAUTHORISED).json({
                    success: false,
                    message: "Unauthorised access"
                })
            }

            const movie = await movieModel.findById(movieId);

            if (!movie) {
                return res.status(STATUS_CODE.NOT_FOUND).json({
                    success: false,
                    message: "No movie available to delete"
                })
            }

            await movieModel.findByIdAndDelete(movieId);

            return res.status(STATUS_CODE.OK).json({
                success: true,
                message: 'Movie deleted successfully'
            })
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async allMovies(req, res) {
        try {
            const movies = await movieManageModel.aggregate([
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
                        theater: {
                            $push: "$theaterId"
                        },
                        timing: {
                            $push: "$showTiming"
                        }
                    }
                }
            ])

            return res.status(STATUS_CODE.OK).json({
                success: true,
                message: 'Available movie List',
                count: movies.length,
                data: movies
            })
        }
        catch (err) {
            return res.status(STATUS_CODE.SERVER_ERROR).json({
                success: false,
                message: err.message
            });
        }
    }

    async movieListWithTotalBookings(req, res) {
        try {
            const movie = await movieModel.aggregate([
                {
                    $lookup: {
                        from: "bookings",
                        localField: "_id",
                        foreignField: "movieId",
                        as: "bookings"
                    }
                },
                {
                    $addFields: {
                        totalBookings: {
                            $size: "$bookings"
                        }
                    }
                },
                {
                    $project: {
                        "bookings": 0
                    }
                }
            ])

            return res.status(STATUS_CODE.OK).json({
                success: true,
                message: 'Movie list with total bookings',
                data: movie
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