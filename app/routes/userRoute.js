const express = require("express");

const userController = require("../controllers/userController");
const Upload = require("../utils/cloudinaryFileUpload");
const checkAuth = require("../middleware/checkAuth");

const router = express.Router();

router.post('/register', Upload.single('img'), userController.registerUser);
router.post('/verify', userController.verifyEmail);
router.post('/login', userController.loginUser);

router.get('/profile', checkAuth, userController.fetchUserProfile);
router.patch('/update/profile/:userId', Upload.single('img'), userController.updateProfileDetails);

router.get('/booking', checkAuth, userController.userWiseBookingDetails);


module.exports = router;