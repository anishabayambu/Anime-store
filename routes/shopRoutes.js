const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/productController');

router.get('/', ProductController.getShop);
router.get('/product/:id', ProductController.getProductDetail);

module.exports = router;