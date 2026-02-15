const Product = require('../models/Product');

class ProductController {
    static async getShop(req, res) {
        // CRITICAL FIX: Parse integers explicitly with fallback
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = 10;
        const offset = (page - 1) * limit;
        
        const category = req.query.category || null;
        const search = req.query.search || null;

        try {
            console.log('Fetching products with:', { page, limit, offset, category, search });
            
            const products = await Product.findAll(limit, offset, category, search);
            const totalCount = await Product.countAll(category, search);
            const totalPages = Math.ceil(totalCount / limit);

            res.render('shop/index', {
                products,
                currentPage: page,
                totalPages,
                category,
                search,
                categories: [
                    'Cosplay', 'T-Shirts', 'Hoodies', 'Accessories', 
                    'Keychains', 'Posters', 'Manga', 'Action Figures',
                    'Collectibles', 'Stickers', 'Bags', 'Limited Edition Items'
                ]
            });
        } catch (error) {
            console.error('Shop error:', error);
            res.status(500).render('error', { 
                message: 'Failed to load products',
                status: 500
            });
        }
    }

    static async getProductDetail(req, res) {
        try {
            // CRITICAL FIX: Ensure ID is parsed as integer
            const productId = parseInt(req.params.id, 10);
            
            if (isNaN(productId)) {
                return res.status(400).render('error', { 
                    message: 'Invalid product ID',
                    status: 400
                });
            }
            
            const product = await Product.findById(productId);
            
            if (!product) {
                return res.status(404).render('error', { 
                    message: 'Product not found',
                    status: 404
                });
            }
            
            res.render('shop/product-detail', { product });
        } catch (error) {
            console.error('Product detail error:', error);
            res.status(500).render('error', { 
                message: 'Server error',
                status: 500
            });
        }
    }
}

module.exports = ProductController;