const mysql = require('mysql2/promise');
require('dotenv').config();

class Database {
    constructor() {
        this.pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'kawai_store',
            waitForConnections: true,
            connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 10,
            queueLimit: 0,
            maxIdleTime: 30000,
            enableKeepAlive: true,
            keepAliveInitialDelay: 10000,
            connectTimeout: 10000,
            dateStrings: true,
            typeCast: function(field, next) {
                if (field.type === 'TINY' && field.length === 1) {
                    return field.string() === '1';
                }
                if (field.type === 'JSON') {
                    return JSON.parse(field.string());
                }
                return next();
            },
            ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
        });

        this.pool.on('error', (err) => {
            console.error('Database pool error:', err);
        });
    }

    /**
     * CRITICAL FIX: Use query() instead of execute() for LIMIT/OFFSET
     * execute() prepares statements and is strict about types
     * query() allows proper integer substitution
     */
    async query(sql, params = []) {
        try {
            // Get connection from pool
            const connection = await this.pool.getConnection();
            
            try {
                // CRITICAL: For queries with LIMIT/OFFSET, we must use connection.query()
                // because execute() creates a prepared statement that expects specific types
                
                // Format parameters - ensure integers are actual integers
                const formattedParams = params.map(param => {
                    if (param === null || param === undefined) return null;
                    if (typeof param === 'boolean') return param ? 1 : 0;
                    if (param instanceof Date) {
                        return this.formatDateTime(param);
                    }
                    // Keep numbers as numbers, strings as strings
                    if (typeof param === 'number') return param;
                    if (typeof param === 'string' && !isNaN(param) && param.trim() !== '') {
                        // Check if it looks like an integer
                        if (/^\d+$/.test(param)) return parseInt(param, 10);
                        // Check if it looks like a float
                        if (/^\d+\.\d+$/.test(param)) return parseFloat(param);
                    }
                    return String(param);
                });

                // Use query() instead of execute() to avoid type strictness
                const [results] = await connection.query(sql, formattedParams);
                
                return results;
            } finally {
                connection.release();
            }
        } catch (error) {
            console.error('Query error:', error.message);
            console.error('SQL:', sql);
            console.error('Params:', params);
            throw error;
        }
    }

    formatDateTime(date) {
        if (!(date instanceof Date)) date = new Date(date);
        if (isNaN(date.getTime())) throw new Error('Invalid Date');
        
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }

    // Use execute() only for transactions where we need prepared statements
    async execute(sql, params = []) {
        const connection = await this.pool.getConnection();
        try {
            const [results] = await connection.execute(sql, params);
            return results;
        } finally {
            connection.release();
        }
    }

    async getConnection() {
        return await this.pool.getConnection();
    }

    async transaction(callback) {
        const connection = await this.getConnection();
        try {
            await connection.beginTransaction();
            const result = await callback(connection);
            await connection.commit();
            return result;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async ping() {
        try {
            await this.query('SELECT 1');
            return true;
        } catch (error) {
            return false;
        }
    }
}

module.exports = new Database();