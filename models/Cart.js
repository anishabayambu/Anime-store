const db = require('../config/db');

class Cart {
    constructor(data) {
        this.id = data.id;
        this.user_id = data.user_id;
        this.product_id = data.product_id;
        this.quantity = data.quantity;
    }

    static async findByUserId(userId) {
        const rows = await db.query(
            `SELECT c.*, p.name, p.price, p.image_url, p.stock 
             FROM cart c 
             JOIN products p ON c.product_id = p.id 
             WHERE c.user_id = ?`,
            [userId]
        );
        return rows;
    }

    static async addItem(userId, productId, quantity) {
        // Check if item already exists
        const existing = await db.query(
            'SELECT * FROM cart WHERE user_id = ? AND product_id = ?',
            [userId, productId]
        );

        if (existing.length > 0) {
            // Update quantity
            await db.query(
                'UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?',
                [quantity, userId, productId]
            );
        } else {
            // Insert new item
            await db.query(
                'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
                [userId, productId, quantity]
            );
        }
    }

    static async updateQuantity(cartId, userId, quantity) {
        await db.query(
            'UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?',
            [quantity, cartId, userId]
        );
    }

    static async removeItem(cartId, userId) {
        await db.query('DELETE FROM cart WHERE id = ? AND user_id = ?', [cartId, userId]);
    }

    static async clearCart(userId) {
        await db.query('DELETE FROM cart WHERE user_id = ?', [userId]);
    }
}

module.exports = Cart;