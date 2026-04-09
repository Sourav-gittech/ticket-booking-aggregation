const mongoose = require('mongoose')

const Schema = mongoose.Schema;

const movieSchema = new Schema({
    name: {
        type: String,
        require: true
    },
    genre: {
        type: String,
        require: true
    },
    language: {
        type: [String],
        require: true
    },
    duration: {
        type: String,
        require: true
    },
    cast: {
        type: [String],
        require: true
    },
    director: {
        type: String,
        require: true
    },
    releaseDate: {
        type: Date,
        default: Date.now()
    },
})

const movieModel = mongoose.model("movie", movieSchema);

module.exports = movieModel;