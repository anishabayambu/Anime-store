const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const rateLimit = require('express-rate-limit');

// Rate limiting for auth routes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 requests per windowMs
    message: 'Too many attempts, please try again later'
});

router.get('/register', AuthController.showRegister);
router.post('/register', authLimiter, AuthController.validateRegistration, AuthController.register);

router.get('/login', AuthController.showLogin);
router.post('/login', authLimiter, AuthController.validateLogin, AuthController.login);

router.get('/verify-otp', AuthController.showVerifyOtp);
router.post('/verify-otp', AuthController.verifyOtp);

router.get('/logout', AuthController.logout);

module.exports = router;