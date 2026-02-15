const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/orderController');
const AuthMiddleware = require('../middleware/authMiddleware');

router.use(AuthMiddleware.authenticate);

router.get('/checkout', OrderController.checkoutPage);
router.post('/place', OrderController.placeOrder);
router.get('/history', OrderController.orderHistory);

module.exports = router;