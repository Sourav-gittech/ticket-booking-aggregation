const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const movieManageSchema = new Schema({
    theaterId: {
        type: Schema.Types.ObjectId,
        ref: 'theater'
    },
    movieId: {
        type: Schema.Types.ObjectId,
        ref: 'movie'
    },
    screenNumber: {
        type: Number,
        require: true
    },
    showTiming: {
        type: [String],
        require: true
    }
})

const movieManageModel = mongoose.model("manageMovie", movieManageSchema);

module.exports = movieManageModel;