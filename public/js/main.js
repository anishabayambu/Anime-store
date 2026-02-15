/**
 * Kawai Store - Main JavaScript
 * Premium Anime Merchandise E-Commerce Platform
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initMobileMenu();
    initFlashMessages();
    initCartQuantityControls();
    initImagePreviews();
    initSmoothScroll();
    initLazyLoading();
    initSearchSuggestions();
    initFormValidations();
    initAnimations();
});

/**
 * Mobile Navigation Menu
 */
function initMobileMenu() {
    const navbar = document.querySelector('.navbar');
    
    // Create mobile menu button if it doesn't exist
    if (!document.querySelector('.mobile-menu-btn')) {
        const mobileBtn = document.createElement('button');
        mobileBtn.className = 'mobile-menu-btn';
        mobileBtn.innerHTML = '☰';
        mobileBtn.style.cssText = `
            display: none;
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
        `;
        
        const navContainer = document.querySelector('.nav-container');
        navContainer.appendChild(mobileBtn);
        
        // Add mobile styles
        const style = document.createElement('style');
        style.textContent = `
            @media (max-width: 768px) {
                .mobile-menu-btn {
                    display: block !important;
                }
                .nav-links {
                    display: none;
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    background: var(--nav-blue);
                    flex-direction: column;
                    padding: 1rem;
                }
                .nav-links.active {
                    display: flex;
                }
                .nav-links a {
                    margin: 0.5rem 0;
                    padding: 0.5rem;
                }
            }
        `;
        document.head.appendChild(style);
        
        // Toggle menu
        mobileBtn.addEventListener('click', () => {
            const navLinks = document.querySelector('.nav-links');
            navLinks.classList.toggle('active');
        });
    }
}

/**
 * Flash Messages Auto-Dismiss
 */
function initFlashMessages() {
    const alerts = document.querySelectorAll('.alert');
    
    alerts.forEach(alert => {
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            alert.style.opacity = '0';
            alert.style.transform = 'translateY(-10px)';
            alert.style.transition = 'all 0.3s ease';
            
            setTimeout(() => alert.remove(), 300);
        }, 5000);
        
        // Manual close button
        const closeBtn = document.createElement('span');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            position: absolute;
            right: 10px;
            top: 50%;
            transform: translateY(-50%);
            cursor: pointer;
            font-size: 1.2rem;
            font-weight: bold;
        `;
        closeBtn.addEventListener('click', () => alert.remove());
        
        if (!alert.querySelector('span')) {
            alert.style.position = 'relative';
            alert.appendChild(closeBtn);
        }
    });
}

/**
 * Cart Quantity Controls (AJAX enhancement)
 */
function initCartQuantityControls() {
    const quantityInputs = document.querySelectorAll('.quantity-form input[type="number"]');
    
    quantityInputs.forEach(input => {
        // Create +/- buttons
        const wrapper = document.createElement('div');
        wrapper.className = 'quantity-wrapper';
        wrapper.style.cssText = `
            display: flex;
            align-items: center;
            gap: 0.5rem;
        `;
        
        const minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.textContent = '-';
        minusBtn.className = 'qty-btn minus';
        
        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.textContent = '+';
        plusBtn.className = 'qty-btn plus';
        
        // Style buttons
        const btnStyle = `
            width: 30px;
            height: 30px;
            border: none;
            background: #ff6b6b;
            color: white;
            border-radius: 5px;
            cursor: pointer;
            font-weight: bold;
            transition: background 0.3s;
        `;
        minusBtn.style.cssText = btnStyle;
        plusBtn.style.cssText = btnStyle;
        
        // Insert buttons
        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(minusBtn);
        wrapper.appendChild(input);
        wrapper.appendChild(plusBtn);
        
        // Button functionality
        minusBtn.addEventListener('click', () => {
            if (input.value > 1) {
                input.value = parseInt(input.value) - 1;
                input.form.submit();
            }
        });
        
        plusBtn.addEventListener('click', () => {
            const max = parseInt(input.getAttribute('max')) || 99;
            if (parseInt(input.value) < max) {
                input.value = parseInt(input.value) + 1;
                input.form.submit();
            }
        });
        
        // Hover effects
        minusBtn.addEventListener('mouseenter', () => minusBtn.style.background = '#ff5252');
        minusBtn.addEventListener('mouseleave', () => minusBtn.style.background = '#ff6b6b');
        plusBtn.addEventListener('mouseenter', () => plusBtn.style.background = '#ff5252');
        plusBtn.addEventListener('mouseleave', () => plusBtn.style.background = '#ff6b6b');
    });
}

/**
 * Image Preview for Admin Product Upload
 */
function initImagePreviews() {
    const fileInput = document.querySelector('input[type="file"][name="image"]');
    const previewContainer = document.querySelector('.image-preview');
    
    if (fileInput && !previewContainer) {
        // Create preview container
        const preview = document.createElement('div');
        preview.className = 'image-preview';
        preview.style.cssText = `
            margin-top: 1rem;
            width: 200px;
            height: 200px;
            border: 2px dashed #ddd;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            background: #f8f9fa;
        `;
        preview.innerHTML = '<span style="color: #999;">Image Preview</span>';
        
        fileInput.parentNode.appendChild(preview);
        
        // Handle file selection
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    preview.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: 100%; object-fit: cover;">`;
                };
                reader.readAsDataURL(file);
            }
        });
    }
}

/**
 * Smooth Scroll for Anchor Links
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * Lazy Loading for Images
 */
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for older browsers
        images.forEach(img => {
            img.src = img.dataset.src;
        });
    }
}

/**
 * Search Suggestions (Debounced)
 */
function initSearchSuggestions() {
    const searchInput = document.querySelector('.search-bar input[name="search"]');
    
    if (searchInput) {
        let debounceTimer;
        
        searchInput.addEventListener('input', function() {
            clearTimeout(debounceTimer);
            
            debounceTimer = setTimeout(() => {
                const query = this.value.trim();
                if (query.length > 2) {
                    fetchSearchSuggestions(query);
                }
            }, 300);
        });
    }
}

async function fetchSearchSuggestions(query) {
    try {
        // This would connect to a backend endpoint in production
        // For now, we'll just highlight matching products on the page
        const products = document.querySelectorAll('.product-card h4');
        
        products.forEach(title => {
            const text = title.textContent.toLowerCase();
            const card = title.closest('.product-card');
            
            if (text.includes(query.toLowerCase())) {
                card.style.boxShadow = '0 0 20px rgba(255, 107, 107, 0.5)';
                card.style.transform = 'scale(1.02)';
            } else {
                card.style.opacity = '0.5';
            }
        });
        
        // Reset after 3 seconds
        setTimeout(() => {
            document.querySelectorAll('.product-card').forEach(card => {
                card.style.boxShadow = '';
                card.style.transform = '';
                card.style.opacity = '';
            });
        }, 3000);
        
    } catch (error) {
        console.error('Search error:', error);
    }
}

/**
 * Form Validations (Client-side enhancement)
 */
function initFormValidations() {
    // Password strength indicator
    const passwordInput = document.querySelector('input[name="password"][type="password"]');
    
    if (passwordInput) {
        const strengthIndicator = document.createElement('div');
        strengthIndicator.className = 'password-strength';
        strengthIndicator.style.cssText = `
            height: 4px;
            margin-top: 0.5rem;
            border-radius: 2px;
            transition: all 0.3s;
            background: #e0e0e0;
        `;
        
        const strengthText = document.createElement('span');
        strengthText.style.cssText = `
            font-size: 0.8rem;
            color: #666;
            display: block;
            margin-top: 0.3rem;
        `;
        
        passwordInput.parentNode.appendChild(strengthIndicator);
        passwordInput.parentNode.appendChild(strengthText);
        
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            const strength = calculatePasswordStrength(password);
            
            strengthIndicator.style.width = strength.percent + '%';
            strengthIndicator.style.background = strength.color;
            strengthText.textContent = strength.label;
            strengthText.style.color = strength.color;
        });
    }
    
    // Confirm password match
    const confirmInput = document.querySelector('input[name="confirm_password"]');
    const passwordField = document.querySelector('input[name="password"]');
    
    if (confirmInput && passwordField) {
        confirmInput.addEventListener('input', function() {
            if (this.value !== passwordField.value) {
                this.style.borderColor = '#e74c3c';
            } else {
                this.style.borderColor = '#27ae60';
            }
        });
    }
}

function calculatePasswordStrength(password) {
    let score = 0;
    
    if (password.length >= 8) score += 25;
    if (password.match(/[a-z]/)) score += 15;
    if (password.match(/[A-Z]/)) score += 15;
    if (password.match(/[0-9]/)) score += 20;
    if (password.match(/[^A-Za-z0-9]/)) score += 25;
    
    const colors = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#27ae60'];
    const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    
    const index = Math.min(Math.floor(score / 20), 4);
    
    return {
        percent: score,
        color: colors[index],
        label: labels[index]
    };
}

/**
 * Scroll Animations
 */
function initAnimations() {
    const animatedElements = document.querySelectorAll('.product-card, .feature-card, .stat-card');
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    animatedElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(el);
    });
}

/**
 * Utility Functions
 */

// Format price in NPR
function formatPrice(price) {
    return 'Rs. ' + parseFloat(price).toLocaleString('en-NP', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 1rem 2rem;
        background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        color: white;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add toast animations
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(toastStyles);

// Confirm dialog for delete actions
document.querySelectorAll('form[action*="delete"]').forEach(form => {
    form.addEventListener('submit', function(e) {
        if (!confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
            e.preventDefault();
        }
    });
});

// Stock validation before add to cart
document.querySelectorAll('form[action="/cart/add"]').forEach(form => {
    form.addEventListener('submit', function(e) {
        const stock = parseInt(this.closest('.product-card')?.dataset.stock || 999);
        const currentQty = parseInt(this.querySelector('input[name="quantity"]')?.value || 1);
        
        if (currentQty > stock) {
            e.preventDefault();
            showToast(`Only ${stock} items available in stock!`, 'error');
        }
    });
});

// Real-time clock for OTP expiration (if on OTP page)
const otpTimer = document.querySelector('.timer');
if (otpTimer) {
    let timeLeft = 300; // 5 minutes in seconds
    
    const timerInterval = setInterval(() => {
        timeLeft--;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        
        otpTimer.textContent = `Code expires in ${minutes}:${seconds.toString().padStart(2, '0')}`;
        otpTimer.style.color = timeLeft < 60 ? '#e74c3c' : '#666';
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            otpTimer.textContent = 'Code expired. Please request a new one.';
            otpTimer.style.color = '#e74c3c';
            
            // Disable submit button
            const submitBtn = document.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.style.opacity = '0.5';
            }
        }
    }, 1000);
}

// Add loading state to buttons
document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', function() {
        const submitBtn = this.querySelector('button[type="submit"]');
        if (submitBtn && !submitBtn.classList.contains('no-loading')) {
            submitBtn.dataset.originalText = submitBtn.textContent;
            submitBtn.textContent = 'Processing...';
            submitBtn.disabled = true;
            
            // Re-enable after 10 seconds in case of error
            setTimeout(() => {
                submitBtn.textContent = submitBtn.dataset.originalText;
                submitBtn.disabled = false;
            }, 10000);
        }
    });
});

// Parallax effect for hero section
window.addEventListener('scroll', throttle(() => {
    const hero = document.querySelector('.hero');
    if (hero) {
        const scrolled = window.pageYOffset;
        hero.style.backgroundPositionY = (scrolled * 0.5) + 'px';
    }
}, 16));

// Back to top button
const backToTopBtn = document.createElement('button');
backToTopBtn.id = 'backToTop';
backToTopBtn.innerHTML = '↑';
backToTopBtn.style.cssText = `
    position: fixed;
    bottom: 30px;
    right: 30px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: var(--primary-gradient);
    color: white;
    border: none;
    cursor: pointer;
    font-size: 1.5rem;
    opacity: 0;
    transition: all 0.3s;
    z-index: 999;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
`;

document.body.appendChild(backToTopBtn);

window.addEventListener('scroll', throttle(() => {
    if (window.pageYOffset > 300) {
        backToTopBtn.style.opacity = '1';
        backToTopBtn.style.pointerEvents = 'auto';
    } else {
        backToTopBtn.style.opacity = '0';
        backToTopBtn.style.pointerEvents = 'none';
    }
}, 100));

backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// Print order functionality
const printButtons = document.querySelectorAll('.btn-print');
printButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        window.print();
    });
});

// Export functions for global access
window.KawaiStore = {
    formatPrice,
    showToast,
    debounce,
    throttle
};