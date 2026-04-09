const express = require("express");

const movieManageController = require("../controllers/movieManageController");
const checkAuth = require("../middleware/checkAuth");

const router = express.Router();

router.post('/add',checkAuth, movieManageController.addMovieToTheater);

router.get('/movie/:movieId', movieManageController.getTeaterDetailsByMovie);


module.exports = router;