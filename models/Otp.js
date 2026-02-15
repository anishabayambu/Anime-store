const db = require('../config/db');

class Otp {
    constructor(data) {
        this.id = data.id;
        this.user_id = data.user_id;
        this.otp_code = data.otp_code;
        this.type = data.type;
        this.expires_at = data.expires_at;
        this.is_used = data.is_used;
    }

    static async create(userId, otpCode, type) {
        // OTP expires in 5 minutes
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
        
        const result = await db.query(
            'INSERT INTO otps (user_id, otp_code, type, expires_at) VALUES (?, ?, ?, ?)',
            [userId, otpCode, type, expiresAt]
        );
        
        return result.insertId;
    }

    static async findValidOtp(userId, otpCode, type) {
        const rows = await db.query(
            'SELECT * FROM otps WHERE user_id = ? AND otp_code = ? AND type = ? AND is_used = FALSE AND expires_at > NOW()',
            [userId, otpCode, type]
        );
        return rows.length ? new Otp(rows[0]) : null;
    }

    static async markAsUsed(otpId) {
        await db.query('UPDATE otps SET is_used = TRUE WHERE id = ?', [otpId]);
    }
}

module.exports = Otp;