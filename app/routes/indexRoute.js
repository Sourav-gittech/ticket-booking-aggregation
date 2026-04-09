const express = require("express");

const userRoute = require("./userRoute");
const movieRoute = require("./movieRoute");
const theaterRoute = require("./theaterRoute");
const movieManageRoute = require("./movieManageRoute");
const bookingRoute = require("./bookingRoute");

const router = express.Router();

router.use('/user', userRoute);
router.use('/movie', movieRoute);
router.use('/theater', theaterRoute);
router.use('/movie/manage', movieManageRoute);
router.use('/booking', bookingRoute);

module.exports = router;