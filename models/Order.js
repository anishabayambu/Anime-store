const db = require('../config/db');

class Order {
    constructor(data) {
        this.id = data.id;
        this.user_id = data.user_id;
        this.total_amount = data.total_amount;
        this.status = data.status;
        this.shipping_address = data.shipping_address;
        this.created_at = data.created_at;
    }

    /**
     * Helper to format date for MySQL (if needed in future)
     */
    static formatDate(date) {
        if (!(date instanceof Date)) return date;
        
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }

    static async create(userId, totalAmount, shippingAddress, items) {
        const connection = await db.getConnection();
        
        try {
            await connection.beginTransaction();

            // Create order - use NOW() for timestamp, or format explicitly
            const [orderResult] = await connection.execute(
                'INSERT INTO orders (user_id, total_amount, shipping_address, created_at) VALUES (?, ?, ?, NOW())',
                [
                    parseInt(userId, 10), 
                    parseFloat(totalAmount), 
                    String(shippingAddress)
                ]
            );
            
            const orderId = orderResult.insertId;

            // Add order items
            for (const item of items) {
                await connection.execute(
                    'INSERT INTO order_items (order_id, product_id, quantity, price_at_time) VALUES (?, ?, ?, ?)',
                    [
                        parseInt(orderId, 10),
                        parseInt(item.product_id, 10),
                        parseInt(item.quantity, 10),
                        parseFloat(item.price)
                    ]
                );
                
                // Update stock
                await connection.execute(
                    'UPDATE products SET stock = stock - ? WHERE id = ?',
                    [parseInt(item.quantity, 10), parseInt(item.product_id, 10)]
                );
            }

            await connection.commit();
            return orderId;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async findByUserId(userId) {
        const rows = await db.query(
            `SELECT o.*, u.full_name, u.email 
             FROM orders o 
             JOIN users u ON o.user_id = u.id 
             WHERE o.user_id = ? 
             ORDER BY o.created_at DESC`,
            [parseInt(userId, 10)]
        );
        return rows.map(row => new Order(row));
    }

    static async findAll() {
        const rows = await db.query(
            `SELECT o.*, u.full_name, u.email 
             FROM orders o 
             JOIN users u ON o.user_id = u.id 
             ORDER BY o.created_at DESC`
        );
        return rows.map(row => new Order(row));
    }

    static async updateStatus(orderId, status) {
        await db.query(
            'UPDATE orders SET status = ? WHERE id = ?',
            [String(status), parseInt(orderId, 10)]
        );
    }
}

module.exports = Order;