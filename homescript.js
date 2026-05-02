/* ============================================
   KAIN TAYO FOOD HUB - JAVASCRIPT
   Interactive Features & Animations
   ============================================ */

// ============================================
// BUTTON CLICK HANDLERS
// ============================================

function handleOrderClick() {
    // Redirect to menu page
    window.location.href = 'menu.html';
}

function handleGetStartedClick() {
    alert('🚀 Get Started - Feature Coming Soon!\n\nThis will redirect to the app download page.');
    // You can replace this with actual navigation:
    // window.location.href = '/download';
}

// ============================================
// SMOOTH SCROLL FOR NAVIGATION LINKS
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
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

// ============================================
// PAGE LOAD ANIMATION
// ============================================

window.addEventListener('load', () => {
    // Fade in hero section on page load
    const heroLeft = document.querySelector('.hero-left');
    if (heroLeft) {
        heroLeft.style.animation = 'fadeInLeft 0.8s ease-out';
    }
});

// ============================================
// INTERSECTION OBSERVER FOR FEATURE CARDS
// ============================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all feature cards
document.querySelectorAll('.feature-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'all 0.6s ease-out';
    observer.observe(card);
});

// ============================================
// MOBILE MENU TOGGLE
// ============================================

const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navbarMenu = document.querySelector('.navbar-menu');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        navbarMenu.classList.toggle('active');
        
        // Animate hamburger menu
        const spans = mobileMenuBtn.querySelectorAll('span');
        spans.forEach(span => span.classList.toggle('active'));
    });
}

// Close mobile menu when a link is clicked
document.querySelectorAll('.navbar-link').forEach(link => {
    link.addEventListener('click', () => {
        navbarMenu.classList.remove('active');
        const spans = mobileMenuBtn.querySelectorAll('span');
        spans.forEach(span => span.classList.remove('active'));
    });
});

// ============================================
// BUTTON HOVER EFFECTS
// ============================================

document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.05)';
    });

    button.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
    });

    button.addEventListener('mousedown', function() {
        this.style.transform = 'scale(0.95)';
    });

    button.addEventListener('mouseup', function() {
        this.style.transform = 'scale(1.05)';
    });
});

// ============================================
// FEATURE ICON HOVER ANIMATION
// ============================================

document.querySelectorAll('.feature-icon').forEach(icon => {
    icon.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.1)';
    });

    icon.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
    });
});

// ============================================
// FOOD PLATE ROTATION ANIMATION
// ============================================

document.querySelectorAll('.food-plate').forEach(plate => {
    plate.addEventListener('mouseenter', function() {
        this.style.transform = 'rotate(0deg) scale(1.05)';
    });

    plate.addEventListener('mouseleave', function() {
        // Reset to original rotation
        const classList = this.className;
        if (classList.includes('food-plate-1')) {
            this.style.transform = 'rotate(-12deg)';
        } else if (classList.includes('food-plate-2')) {
            this.style.transform = 'rotate(12deg)';
        } else if (classList.includes('food-plate-3')) {
            this.style.transform = 'rotate(-6deg)';
        }
    });
});

// ============================================
// PERFORMANCE OPTIMIZATION
// ============================================

// Debounce scroll events for better performance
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

// ============================================
// CONSOLE MESSAGE
// ============================================

console.log('%c🍽️ Welcome to Kain Tayo Food Hub!', 'font-size: 20px; color: #F97316; font-weight: bold;');
console.log('%cModern Food Ordering Landing Page', 'font-size: 14px; color: #1F2937;');
console.log('%cDesigned with ❤️ using HTML, CSS, and JavaScript', 'font-size: 12px; color: #6B7280;');
