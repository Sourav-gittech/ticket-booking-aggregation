const express = require("express");

const theaterController = require("../controllers/theaterController");
const checkAuth = require("../middleware/checkAuth");

const router = express.Router();

router.post('/add', checkAuth, theaterController.addTheater);


module.exports = router;