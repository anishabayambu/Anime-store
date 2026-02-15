const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

class AdminController {
    // Dashboard
    static async dashboard(req, res) {
        try {
            const totalProducts = await Product.countAll();
            const totalOrdersResult = await Order.findAll();
            const totalOrders = totalOrdersResult ? totalOrdersResult.length : 0;
            const totalUsers = await User.countAll();
            
            res.render('admin/dashboard', { 
                totalProducts: totalProducts || 0, 
                totalOrders: totalOrders || 0, 
                totalUsers: totalUsers || 0,
                user: req.user
            });
        } catch (error) {
            console.error('Dashboard error:', error);
            // Render with zeros instead of crashing
            res.render('admin/dashboard', { 
                totalProducts: 0, 
                totalOrders: 0, 
                totalUsers: 0,
                user: req.user,
                error: 'Failed to load some statistics'
            });
        }
    }

    // Show add product form
    static showAddProduct(req, res) {
        res.render('admin/add-product', {
            categories: [
                'Cosplay', 'T-Shirts', 'Hoodies', 'Accessories', 
                'Keychains', 'Posters', 'Manga', 'Action Figures',
                'Collectibles', 'Stickers', 'Bags', 'Limited Edition Items'
            ],
            user: req.user
        });
    }

    // Create product
    static async createProduct(req, res) {
        const { name, description, price, category, stock, badge } = req.body;
        
        // Handle image - if no file uploaded, set null
        const image_url = req.file ? `/uploads/${req.file.filename}` : null;

        try {
            // Validate required fields
            if (!name || !price || !category || !stock) {
                throw new Error('Name, price, category and stock are required');
            }

            await Product.create({
                name, 
                description: description || '', 
                price: parseFloat(price), 
                category, 
                stock: parseInt(stock, 10), 
                badge: badge || null, 
                image_url
            });
            
            console.log('✅ Product created:', name);
            res.redirect('/admin/products');
        } catch (error) {
            console.error('Create product error:', error);
            
            // Delete uploaded file if product creation failed
            if (req.file) {
                const fs = require('fs');
                const path = require('path');
                const filePath = path.join(__dirname, '..', 'public', 'uploads', req.file.filename);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                    console.log('🗑️  Deleted failed upload:', req.file.filename);
                }
            }
            
            res.render('admin/add-product', { 
                error: 'Failed to create product: ' + error.message,
                categories: [
                    'Cosplay', 'T-Shirts', 'Hoodies', 'Accessories', 
                    'Keychains', 'Posters', 'Manga', 'Action Figures',
                    'Collectibles', 'Stickers', 'Bags', 'Limited Edition Items'
                ],
                user: req.user
            });
        }
    }

    // List products for management
    static async manageProducts(req, res) {
        try {
            const products = await Product.findAll(100, 0);
            res.render('admin/manage-products', { 
                products: products || [],
                user: req.user
            });
        } catch (error) {
            console.error('Manage products error:', error);
            res.status(500).render('error', { 
                message: 'Failed to load products',
                status: 500
            });
        }
    }

    // Delete product
    static async deleteProduct(req, res) {
        try {
            const productId = parseInt(req.params.id, 10);
            if (isNaN(productId)) {
                throw new Error('Invalid product ID');
            }
            
            await Product.delete(productId);
            console.log('🗑️  Product deleted:', productId);
            res.redirect('/admin/products');
        } catch (error) {
            console.error('Delete product error:', error);
            res.redirect('/admin/products');
        }
    }

    // View all orders
    static async viewOrders(req, res) {
        try {
            const orders = await Order.findAll();
            res.render('admin/view-orders', { 
                orders: orders || [],
                user: req.user
            });
        } catch (error) {
            console.error('View orders error:', error);
            res.status(500).render('error', { 
                message: 'Failed to load orders',
                status: 500
            });
        }
    }

    // Update order status
    static async updateOrderStatus(req, res) {
        try {
            const { orderId, status } = req.body;
            
            if (!orderId || !status) {
                throw new Error('Order ID and status are required');
            }
            
            await Order.updateStatus(orderId, status);
            console.log('📦 Order status updated:', orderId, '→', status);
            res.redirect('/admin/orders');
        } catch (error) {
            console.error('Update status error:', error);
            res.redirect('/admin/orders');
        }
    }
}

module.exports = AdminController;