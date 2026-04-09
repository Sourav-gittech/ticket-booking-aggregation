const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const theaterSchema = new Schema({
    name: {
        type: String,
        require: true
    },
    location: {
        type: String,
        require: true
    },
    numberOfScreen: {
        type: Number,
        require: true
    },
    availableTicket: {
        type: Number,
        require: true
    }
})

const theaterModel = mongoose.model("theater", theaterSchema);

module.exports = theaterModel;