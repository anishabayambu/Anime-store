const db = require('../config/db');

class Product {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
        this.price = parseFloat(data.price);
        this.category = data.category;
        this.stock = parseInt(data.stock, 10);
        this.image_url = data.image_url;
        this.badge = data.badge;
    }

    static async findAll(limit = 10, offset = 0, category = null, search = null) {
        // CRITICAL FIX: Ensure these are actual integers
        const safeLimit = Math.max(1, parseInt(limit, 10) || 10);
        const safeOffset = Math.max(0, parseInt(offset, 10) || 0);

        let sql = 'SELECT * FROM products WHERE 1=1';
        const params = [];

        if (category) {
            sql += ' AND category = ?';
            params.push(category);
        }

        if (search) {
            sql += ' AND name LIKE ?';
            params.push(`%${search}%`);
        }

        // CRITICAL: Use template literals for LIMIT/OFFSET since they're integers
        // This avoids the prepared statement type issue entirely
        sql += ' ORDER BY created_at DESC';
        sql += ` LIMIT ${safeLimit} OFFSET ${safeOffset}`;

        // Only pass string/params to the query, not LIMIT/OFFSET
        const rows = await db.query(sql, params);
        return rows.map(row => new Product(row));
    }

    static async countAll(category = null, search = null) {
        let sql = 'SELECT COUNT(*) as total FROM products WHERE 1=1';
        const params = [];

        if (category) {
            sql += ' AND category = ?';
            params.push(category);
        }

        if (search) {
            sql += ' AND name LIKE ?';
            params.push(`%${search}%`);
        }

        const [result] = await db.query(sql, params);
        return parseInt(result.total, 10);
    }

    static async findById(id) {
        const rows = await db.query('SELECT * FROM products WHERE id = ?', [parseInt(id, 10)]);
        return rows.length ? new Product(rows[0]) : null;
    }

    static async create(productData) {
        const { name, description, price, category, stock, image_url, badge } = productData;
        
        const result = await db.query(
            'INSERT INTO products (name, description, price, category, stock, image_url, badge) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [
                name, 
                description, 
                parseFloat(price), 
                category, 
                parseInt(stock, 10), 
                image_url, 
                badge
            ]
        );
        return result.insertId;
    }

    static async update(id, productData) {
        const { name, description, price, category, stock, image_url, badge } = productData;
        
        await db.query(
            'UPDATE products SET name = ?, description = ?, price = ?, category = ?, stock = ?, image_url = ?, badge = ? WHERE id = ?',
            [
                name, 
                description, 
                parseFloat(price), 
                category, 
                parseInt(stock, 10), 
                image_url, 
                badge, 
                parseInt(id, 10)
            ]
        );
    }

    static async delete(id) {
        await db.query('DELETE FROM products WHERE id = ?', [parseInt(id, 10)]);
    }

    static async updateStock(id, quantity) {
        await db.query(
            'UPDATE products SET stock = stock - ? WHERE id = ?', 
            [parseInt(quantity, 10), parseInt(id, 10)]
        );
    }
}

module.exports = Product;