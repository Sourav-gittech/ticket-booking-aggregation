const express = require('express');

const movieController = require('./../controllers/movieController');
const checkAuth = require('../middleware/checkAuth');

const router = express.Router();

router.post('/add', checkAuth, movieController.addMovie);
router.post('/update/:movieId', checkAuth, movieController.updateMovieDetails);
router.post('/delete/:movieId', checkAuth, movieController.deleteMovieDetails);

router.get('/', movieController.allMovies);
router.get('/bookings/', movieController.movieListWithTotalBookings);

module.exports = router;