const express = require('express');
const router = express.Router();
const CartController = require('../controllers/cartController');
const AuthMiddleware = require('../middleware/authMiddleware');

router.use(AuthMiddleware.authenticate);

router.get('/', CartController.viewCart);
router.post('/add', CartController.addToCart);
router.post('/update', CartController.updateQuantity);
router.post('/remove', CartController.removeItem);

module.exports = router;