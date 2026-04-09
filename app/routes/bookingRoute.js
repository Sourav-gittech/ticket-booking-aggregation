const express = require("express");

const bookingController = require("../controllers/bookingController");

const checkAuth = require("../middleware/checkAuth");

const router = express.Router();

router.post('/add', checkAuth, bookingController.addBooking);

router.get('/cancel/:bookingId', checkAuth, bookingController.cancelBooking);


module.exports = router;