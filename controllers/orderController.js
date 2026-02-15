const Cart = require('../models/Cart');
const Order = require('../models/Order');

class OrderController {
    // Checkout page
    static async checkoutPage(req, res) {
        try {
            const cartItems = await Cart.findByUserId(req.userId);
            if (cartItems.length === 0) {
                return res.redirect('/cart');
            }
            
            const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            // Ensure user data is available for the form
            const User = require('../models/User');
            const user = await User.findById(req.userId);
            
            res.render('cart/checkout', { 
                cartItems, 
                total,
                user  // Pass user for pre-filling form
            });
        } catch (error) {
            console.error('Checkout page error:', error);
            res.redirect('/cart');
        }
    }

    // Process order
    static async placeOrder(req, res) {
        const { shipping_address, full_name, email, phone } = req.body;

        try {
            const cartItems = await Cart.findByUserId(req.userId);
            if (cartItems.length === 0) {
                return res.status(400).json({ error: 'Cart is empty' });
            }

            const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            const items = cartItems.map(item => ({
                product_id: item.product_id,
                quantity: item.quantity,
                price: item.price
            }));

            // Format shipping address with additional details
            const fullAddress = `${full_name}\n${email}\n${phone}\n${shipping_address}`;

            await Order.create(req.userId, total, fullAddress, items);
            await Cart.clearCart(req.userId);

            res.redirect('/orders/history');
        } catch (error) {
            console.error('Place order error:', error);
            res.status(500).render('error', { 
                message: 'Order failed. Please try again.',
                status: 500
            });
        }
    }

    // Order history
    static async orderHistory(req, res) {
        try {
            const orders = await Order.findByUserId(req.userId);
            
            // Ensure orders is always an array
            if (!orders) {
                return res.render('orders/history', { orders: [] });
            }
            
            res.render('orders/history', { orders });
        } catch (error) {
            console.error('Order history error:', error);
            res.status(500).render('error', { 
                message: 'Failed to load orders',
                status: 500
            });
        }
    }
}

module.exports = OrderController;