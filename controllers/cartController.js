const Cart = require('../models/Cart');
const Product = require('../models/Product');

class CartController {
    // View cart
    static async viewCart(req, res) {
        try {
            const cartItems = await Cart.findByUserId(req.userId);
            const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            res.render('cart/cart', { cartItems, total });
        } catch (error) {
            console.error(error);
            res.status(500).render('error', { message: 'Failed to load cart' });
        }
    }

    // Add to cart
    static async addToCart(req, res) {
        const { productId, quantity = 1 } = req.body;

        try {
            const product = await Product.findById(productId);
            if (!product || product.stock < quantity) {
                return res.status(400).json({ error: 'Product not available in requested quantity' });
            }

            await Cart.addItem(req.userId, productId, parseInt(quantity));
            res.redirect('/cart');
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to add item' });
        }
    }

    // Update quantity
    static async updateQuantity(req, res) {
        const { cartId, quantity } = req.body;

        try {
            if (quantity < 1) {
                await Cart.removeItem(cartId, req.userId);
            } else {
                await Cart.updateQuantity(cartId, req.userId, quantity);
            }
            res.redirect('/cart');
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to update cart' });
        }
    }

    // Remove item
    static async removeItem(req, res) {
        const { cartId } = req.body;

        try {
            await Cart.removeItem(cartId, req.userId);
            res.redirect('/cart');
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to remove item' });
        }
    }
}

module.exports = CartController;