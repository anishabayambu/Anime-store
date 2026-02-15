const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthMiddleware {
    static authenticate(req, res, next) {
        const token = req.cookies.token;

        if (!token) {
            return res.redirect('/auth/login');
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.userId = decoded.userId;
            req.userRole = decoded.role;
            next();
        } catch (error) {
            res.clearCookie('token');
            return res.redirect('/auth/login');
        }
    }

    static async attachUser(req, res, next) {
        const token = req.cookies.token;
        res.locals.user = null;

        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const user = await User.findById(decoded.userId);
                res.locals.user = user;
                req.user = user;
            } catch (error) {
                // Invalid token, continue without user
            }
        }
        next();
    }

    static requireRole(role) {
        return (req, res, next) => {
            if (req.userRole !== role) {
                return res.status(403).render('error', { message: 'Access Denied' });
            }
            next();
        };
    }
}

module.exports = AuthMiddleware;