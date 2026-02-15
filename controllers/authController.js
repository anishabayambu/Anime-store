const { validationResult, body } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Otp = require('../models/Otp');
const emailService = require('../utils/emailService');
const axios = require('axios');

class AuthController {
    // Validation rules
    static validateRegistration = [
        body('full_name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
        body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
        body('password')
            .isLength({ min: 8 })
            .withMessage('Password must be at least 8 characters')
            .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
            .withMessage('Password must contain uppercase, lowercase, number and special character'),
        body('role').optional().isIn(['customer', 'admin']).withMessage('Invalid role')
    ];

    static validateLogin = [
        body('email').isEmail().normalizeEmail(),
        body('password').notEmpty()
    ];

    // Show register page
    static showRegister(req, res) {
        res.render('auth/register', { 
            recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI' // Test key
        });
    }

    // Handle registration
    static async register(req, res) {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('auth/register', { 
                errors: errors.array(),
                recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY 
            });
        }

        const { full_name, email, password, role } = req.body;

        try {
            // Check if user exists
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.render('auth/register', { 
                    error: 'Email already registered',
                    recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY 
                });
            }

            // Create user (inactive)
            const userId = await User.create({ full_name, email, password, role: role || 'customer' });

            // Generate OTP
            const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
            await Otp.create(userId, otpCode, 'registration');

            // Send Email
            await emailService.sendOTP(email, otpCode, 'registration');

            // Redirect to OTP verification
            res.redirect(`/auth/verify-otp?email=${encodeURIComponent(email)}&type=registration`);
        } catch (error) {
            console.error(error);
            res.render('auth/register', { 
                error: 'Registration failed. Please try again.',
                recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY 
            });
        }
    }

    // Show login page
    static showLogin(req, res) {
        res.render('auth/login', { 
            recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'
        });
    }

    // Handle login step 1 (Credentials)
    static async login(req, res) {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('auth/login', { 
                errors: errors.array(),
                recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY 
            });
        }

        const { email, password, 'g-recaptcha-response': recaptchaToken } = req.body;

        // Verify reCAPTCHA
        try {
            const recaptchaVerify = await axios.post('https://www.google.com/recaptcha/api/siteverify', null, {
                params: {
                    secret: process.env.RECAPTCHA_SECRET_KEY,
                    response: recaptchaToken
                }
            });

            if (!recaptchaVerify.data.success) {
                return res.render('auth/login', { 
                    error: 'Please complete the reCAPTCHA',
                    recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY 
                });
            }
        } catch (error) {
            console.error('reCAPTCHA verification failed', error);
        }

        try {
            const user = await User.findByEmail(email);
            if (!user) {
                return res.render('auth/login', { 
                    error: 'Invalid credentials',
                    recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY 
                });
            }

            const isValidPassword = await User.verifyPassword(password, user.password);
            if (!isValidPassword) {
                return res.render('auth/login', { 
                    error: 'Invalid credentials',
                    recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY 
                });
            }

            if (!user.is_verified) {
                return res.render('auth/login', { 
                    error: 'Please verify your account first',
                    recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY 
                });
            }

            // Generate Login OTP
            const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
            await Otp.create(user.id, otpCode, 'login');
            await emailService.sendOTP(email, otpCode, 'login');

            res.redirect(`/auth/verify-otp?email=${encodeURIComponent(email)}&type=login`);
        } catch (error) {
            console.error(error);
            res.render('auth/login', { 
                error: 'Login failed. Please try again.',
                recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY 
            });
        }
    }

    // Show OTP verification page
    static showVerifyOtp(req, res) {
        const { email, type } = req.query;
        res.render('auth/verify-otp', { email, type });
    }

    // Handle OTP verification
    static async verifyOtp(req, res) {
        const { email, otp, type } = req.body;

        try {
            const user = await User.findByEmail(email);
            if (!user) {
                return res.render('auth/verify-otp', { 
                    error: 'User not found', 
                    email, 
                    type 
                });
            }

            const otpRecord = await Otp.findValidOtp(user.id, otp, type);
            if (!otpRecord) {
                return res.render('auth/verify-otp', { 
                    error: 'Invalid or expired OTP', 
                    email, 
                    type 
                });
            }

            // Mark OTP as used
            await Otp.markAsUsed(otpRecord.id);

            if (type === 'registration') {
                await User.updateVerificationStatus(user.id, true);
                return res.redirect('/auth/login?message=Account verified successfully. Please login.');
            } else if (type === 'login') {
                // Generate JWT
                const token = jwt.sign(
                    { userId: user.id, role: user.role },
                    process.env.JWT_SECRET,
                    { expiresIn: process.env.JWT_EXPIRES_IN }
                );

                // Set HTTP-only cookie
                res.cookie('token', token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    maxAge: 24 * 60 * 60 * 1000 // 24 hours
                });

                // Redirect based on role
                if (user.role === 'admin') {
                    return res.redirect('/admin/dashboard');
                } else {
                    return res.redirect('/shop');
                }
            }
        } catch (error) {
            console.error(error);
            res.render('auth/verify-otp', { 
                error: 'Verification failed', 
                email, 
                type 
            });
        }
    }

    // Logout
    static logout(req, res) {
        res.clearCookie('token');
        res.redirect('/');
    }
}

module.exports = AuthController;