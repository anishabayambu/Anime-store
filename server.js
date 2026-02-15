require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const AuthMiddleware = require('./middleware/authMiddleware');
const db = require('./config/db');

const app = express();

// ==================== DATABASE CONNECTION ====================

/**
 * Initialize Database Connection
 * Tests connectivity before starting server
 */
async function initializeDatabase() {
    try {
        // Test connection
        const connection = await db.getConnection();
        console.log('✅ Database connected successfully');
        
        // Check database version/info
        const [rows] = await connection.execute('SELECT VERSION() as version');
        console.log(`📦 MySQL Version: ${rows[0].version}`);
        
        // Verify required tables exist
        const [tables] = await connection.execute(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = ?
        `, [process.env.DB_NAME]);
        
        console.log(`📋 Found ${tables.length} tables in database`);
        
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('Please check:');
        console.error('  1. MySQL server is running');
        console.error('  2. Database credentials in .env are correct');
        console.error('  3. Database "kawai_store" exists');
        return false;
    }
}

// ==================== MIDDLEWARE ====================

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parsing with security options
app.use(cookieParser(process.env.COOKIE_SECRET || 'default-secret'));

// Static files with caching
app.use(express.static(path.join(__dirname, 'public'), {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0
}));

// View engine configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Trust proxy for secure cookies behind reverse proxy (nginx)
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// Attach user context to all requests
app.use(AuthMiddleware.attachUser);

// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url} - ${req.ip}`);
    next();
});

// ==================== ROUTES ====================

// Health check endpoint (includes DB status)
app.get('/health', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({
            status: 'healthy',
            database: 'connected',
            timestamp: new Date().toISOString(),
            uptime: process.uptime()
        });
    } catch (error) {
        res.status(503).json({
            status: 'unhealthy',
            database: 'disconnected',
            error: error.message
        });
    }
});

// API status endpoint
app.get('/api/status', (req, res) => {
    res.json({
        service: 'Kawai Store API',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        database: process.env.DB_NAME,
        timestamp: new Date().toISOString()
    });
});

// Application routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/shop', require('./routes/shopRoutes'));
app.use('/cart', require('./routes/cartRoutes'));
app.use('/orders', require('./routes/orderRoutes'));
app.use('/admin', require('./routes/adminRoutes'));

// Home route with featured products from DB
app.get('/', async (req, res) => {
    try {
        // Fetch featured products (new arrivals and best sellers)
        const featuredProducts = await db.query(`
            SELECT * FROM products 
            WHERE badge IN ('New Arrival', 'Best Seller', 'Limited Edition')
            AND stock > 0
            ORDER BY created_at DESC 
            LIMIT 6
        `);
        
        // Fetch categories with product counts
        const categories = await db.query(`
            SELECT category, COUNT(*) as count 
            FROM products 
            GROUP BY category 
            ORDER BY count DESC
        `);
        
        res.render('home', {
            featuredProducts,
            categories,
            user: res.locals.user
        });
    } catch (error) {
        console.error('Home page error:', error);
        // Render without DB data if query fails
        res.render('home', {
            featuredProducts: [],
            categories: [],
            user: res.locals.user,
            error: 'Could not load featured products'
        });
    }
});

// ==================== ERROR HANDLING ====================

// 404 Not Found handler
app.use((req, res) => {
    res.status(404).render('error', {
        status: 404,
        message: 'Page not found',
        title: '404 - Not Found'
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    
    // Log error details for debugging
    console.error({
        timestamp: new Date().toISOString(),
        url: req.url,
        method: req.method,
        ip: req.ip,
        error: err.message,
        stack: err.stack
    });
    
    // Don't leak error details in production
    const isDevelopment = process.env.NODE_ENV !== 'production';
    
    res.status(err.status || 500).render('error', {
        status: err.status || 500,
        message: isDevelopment ? err.message : 'Something went wrong!',
        title: 'Error',
        stack: isDevelopment ? err.stack : null
    });
});

// ==================== SERVER STARTUP ====================

const PORT = process.env.PORT || 3000;
let server;

/**
 * Start server with database dependency
 */
async function startServer() {
    // Verify database connection first
    const dbConnected = await initializeDatabase();
    
    if (!dbConnected) {
        console.error('\n❌ Server startup aborted due to database connection failure');
        console.error('Please fix database issues and restart the server\n');
        process.exit(1);
    }
    
    // Start HTTP server
    server = app.listen(PORT, () => {
        console.log('\n🚀 =========================================');
        console.log(`🎌 Kawai Store Server Running`);
        console.log(`📍 URL: http://localhost:${PORT}`);
        console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`📦 Database: ${process.env.DB_NAME}@${process.env.DB_HOST}`);
        console.log('=========================================\n');
    });
    
    return server;
}

// ==================== GRACEFUL SHUTDOWN ====================

/**
 * Handle graceful shutdown
 * Closes database connections and HTTP server
 */
async function gracefulShutdown(signal) {
    console.log(`\n${signal} received. Starting graceful shutdown...`);
    
    // Close HTTP server (stop accepting new connections)
    if (server) {
        server.close(() => {
            console.log('✅ HTTP server closed');
        });
    }
    
    // Close database pool
    try {
        await db.pool.end();
        console.log('✅ Database connections closed');
    } catch (err) {
        console.error('Error closing database:', err);
    }
    
    console.log('👋 Goodbye!\n');
    process.exit(0);
}

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    gracefulShutdown('UNHANDLED_REJECTION');
});

// Start the application
startServer().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
});

module.exports = app; // Export for testing