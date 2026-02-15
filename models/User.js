const db = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
    constructor(data) {
        this.id = data.id;
        this.full_name = data.full_name;
        this.email = data.email;
        this.password = data.password;
        this.role = data.role;
        this.is_verified = data.is_verified;
        this.created_at = data.created_at;
    }

    static async findByEmail(email) {
        const rows = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows.length ? new User(rows[0]) : null;
    }

    static async findById(id) {
        const rows = await db.query('SELECT id, full_name, email, role, is_verified, created_at FROM users WHERE id = ?', [parseInt(id, 10)]);
        return rows.length ? new User(rows[0]) : null;
    }

    // CRITICAL FIX: Add findAll method for admin dashboard
    static async findAll(limit = 100, offset = 0) {
        const rows = await db.query(
            'SELECT id, full_name, email, role, is_verified, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
            [parseInt(limit, 10), parseInt(offset, 10)]
        );
        return rows.map(row => new User(row));
    }

    // CRITICAL FIX: Count all users for statistics
    static async countAll() {
        const [result] = await db.query('SELECT COUNT(*) as total FROM users');
        return parseInt(result.total, 10);
    }

    static async create(userData) {
        const { full_name, email, password, role = 'customer' } = userData;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const result = await db.query(
            'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
            [full_name, email, hashedPassword, role]
        );
        
        return result.insertId;
    }

    static async verifyPassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    static async updateVerificationStatus(userId, status) {
        await db.query('UPDATE users SET is_verified = ? WHERE id = ?', [status, parseInt(userId, 10)]);
    }
}

module.exports = User;