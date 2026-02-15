const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const AuthMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.use(AuthMiddleware.authenticate);
router.use(AuthMiddleware.requireRole('admin'));

router.get('/dashboard', AdminController.dashboard);
router.get('/products', AdminController.manageProducts);
router.get('/products/add', AdminController.showAddProduct);

// Add product with multer error handling
router.post('/products/add', (req, res, next) => {
    upload.single('image')(req, res, (err) => {
        if (err) {
            // Handle multer errors
            console.error('Upload error:', err);
            return res.status(400).render('admin/add-product', {
                error: err.message === 'File too large' ? 'Image must be less than 5MB' : err.message,
                categories: [
                    'Cosplay', 'T-Shirts', 'Hoodies', 'Accessories', 
                    'Keychains', 'Posters', 'Manga', 'Action Figures',
                    'Collectibles', 'Stickers', 'Bags', 'Limited Edition Items'
                ],
                user: req.user
            });
        }
        next();
    });
}, AdminController.createProduct);

router.post('/products/delete/:id', AdminController.deleteProduct);
router.get('/orders', AdminController.viewOrders);
router.post('/orders/update-status', AdminController.updateOrderStatus);

module.exports = router;