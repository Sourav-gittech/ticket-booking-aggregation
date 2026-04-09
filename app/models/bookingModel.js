const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const orderSchema = new Schema({
    movieId: {
        type: Schema.Types.ObjectId,
        ref: 'movie'
    },
    theaterId: {
        type: Schema.Types.ObjectId,
        ref: 'theater'
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'user'
    },
    showTime: {
        type: String,
        require: true
    },
    ticket:{
        type: Number,
        require: true
    },
    status: {
        type: String,
        emun: ['completed', 'cancelled'],
        default: "completed"
    },
    createdAt: {
        type: Date,
        default: Date.now()
    }
});

const orderModel = mongoose.model('booking', orderSchema);

module.exports = orderModel;