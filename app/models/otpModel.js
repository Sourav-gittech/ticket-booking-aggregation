const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const otpSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "user"
    },
    otp: {
        type: String,
        require: true
    },
    createdAt: {
        type: Date,
        default: new Date(),
        expires: '5m'
    }
})

const otpModel = mongoose.model("otp", otpSchema);

module.exports = otpModel;