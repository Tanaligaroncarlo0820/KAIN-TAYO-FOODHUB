/* ============================================
   KAIN TAYO MENU PAGE - JAVASCRIPT
   Loads menu from database via get_menu_public.php
   ============================================ */

let menuItems = [];
let cart = [];
let currentFilter = 'all';
let currentSearch = '';
let itemQuantities = {};

// ============================================
// LOAD MENU FROM DATABASE
// ============================================
function loadMenuFromDB() {
    const menuGrid = document.getElementById('menuGrid');

    menuGrid.innerHTML = `
        <div class="menu-loading">
            <div class="loading-spinner"></div>
            <p>Loading menu...</p>
        </div>
    `;

    fetch('get_menu_public.php?t=' + Date.now())
        .then(res => res.json())
        .then(data => {
            if (!data.success) {
                menuGrid.innerHTML = '<p class="no-results-text">Failed to load menu. Please refresh.</p>';
                return;
            }

            menuItems = data.items;

            itemQuantities = {};
            menuItems.forEach(item => {
                itemQuantities[item.id] = 0;
            });

            applyFilters();
            loadCart();
        })
        .catch(err => {
            console.error('Menu load error:', err);
            menuGrid.innerHTML = '<p class="no-results-text">Could not connect to server. Please refresh.</p>';
        });
}

// ============================================
// RENDER MENU ITEMS
// ============================================
function renderMenu(items) {
    const menuGrid = document.getElementById('menuGrid');
    const noResults = document.getElementById('noResults');

    if (items.length === 0) {
        menuGrid.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }

    noResults.style.display = 'none';

    menuGrid.innerHTML = items.map(item => {
        const isSoldOut = item.status === 'soldout';
        const isAvailable = item.available == 1 && !isSoldOut;

        return `
        <div class="menu-item ${isSoldOut ? 'sold-out' : ''}" data-id="${item.id}">
            <div class="menu-item-img-wrapper">
                <img src="${item.image}" 
                     alt="${item.name}" 
                     class="menu-item-image" 
                     style="object-position: 70% center;"
                     onerror="this.style.background='linear-gradient(135deg,#FDBA74,#F97316)';this.src='PICTURES/placeholder.png'">
                ${isSoldOut ? '<div class="sold-out-overlay"><span>SOLD OUT</span></div>' : ''}
            </div>
            <div class="menu-item-content">
                <div class="menu-item-header">
                    <div class="menu-item-name">${item.name}</div>
                    <div class="menu-item-price">₱${parseFloat(item.price).toFixed(2)}</div>
                </div>
                <p class="menu-item-description">${item.description}</p>
                <div class="menu-item-rating">
                    <div class="stars">${generateStars(5)}</div>
                    <span class="rating-count">1</span>
                </div>

                ${isAvailable ? `
                <div class="quantity-control">
                    <button class="qty-btn" onclick="decreaseQuantity(${item.id})">−</button>
                    <span class="qty-display" id="qty-${item.id}">0</span>
                    <button class="qty-btn" onclick="increaseQuantity(${item.id})">+</button>
                </div>
                <button class="add-to-cart-btn" onclick="addToCart(${item.id})">Add to Cart</button>
                ` : `
                <div class="sold-out-msg"><span>Currently Unavailable</span></div>
                `}
            </div>
        </div>
        `;
    }).join('');
}

function generateStars(rating) {
    let stars = '';
    for (let i = 0; i < 5; i++) {
        stars += `<span class="star ${i < rating ? '' : 'empty'}">★</span>`;
    }
    return stars;
}

// ============================================
// FILTERING & SEARCH
// ============================================
function filterByCategory(category) {
    currentFilter = category;
    currentSearch = '';
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    applyFilters();
}

function handleSearch() {
    currentSearch = document.getElementById('searchInput').value.toLowerCase().trim();
    currentFilter = 'all';
    document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
    const allBtn = document.querySelector('[data-category="all"]');
    if (allBtn) allBtn.classList.add('active');
    applyFilters();
}

function applyFilters() {
    let filtered = menuItems;
    if (currentFilter !== 'all') {
        filtered = filtered.filter(item => item.category === currentFilter);
    }
    if (currentSearch) {
        filtered = filtered.filter(item =>
            item.name.toLowerCase().includes(currentSearch) ||
            item.description.toLowerCase().includes(currentSearch)
        );
    }
    renderMenu(filtered);
}

// ============================================
// QUANTITY CONTROLS
// ============================================
function increaseQuantity(itemId) {
    if (!itemQuantities[itemId]) itemQuantities[itemId] = 0;
    itemQuantities[itemId]++;
    const el = document.getElementById(`qty-${itemId}`);
    if (el) el.textContent = itemQuantities[itemId];
}

function decreaseQuantity(itemId) {
    if (!itemQuantities[itemId]) itemQuantities[itemId] = 0;
    if (itemQuantities[itemId] > 0) {
        itemQuantities[itemId]--;
        const el = document.getElementById(`qty-${itemId}`);
        if (el) el.textContent = itemQuantities[itemId];
    }
}

// ============================================
// CART MANAGEMENT
// ============================================
function addToCart(itemId) {
    const quantity = itemQuantities[itemId] || 0;
    if (quantity === 0) {
        alert('Please select a quantity first.');
        return;
    }

    const item = menuItems.find(m => m.id === itemId);
    if (!item) return;

    if (item.status === 'soldout' || item.available == 0) {
        alert('Sorry, this item is currently unavailable.');
        return;
    }

    const existingItem = cart.find(c => c.id === itemId);
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({ ...item, quantity });
    }

    itemQuantities[itemId] = 0;
    const el = document.getElementById(`qty-${itemId}`);
    if (el) el.textContent = 0;

    alert(`${item.name} added to cart!`);
    saveCart();
    updateCartUI();
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
    updateCartUI();
}

function updateCartItemQuantity(itemId, newQuantity) {
    const item = cart.find(c => c.id === itemId);
    if (item) {
        if (newQuantity <= 0) removeFromCart(itemId);
        else {
            item.quantity = newQuantity;
            saveCart();
            updateCartUI();
        }
    }
}

// ============================================
// CART PERSISTENCE
// ============================================
function loadCart() {
    const saved = localStorage.getItem('kainTayoCart');
    if (saved) {
        cart = JSON.parse(saved);
        cart = cart.filter(cartItem => {
            const liveItem = menuItems.find(m => m.id === cartItem.id);
            return liveItem && liveItem.status !== 'soldout' && liveItem.available == 1;
        });
        saveCart();
        updateCartUI();
    }
}

function saveCart() {
    localStorage.setItem('kainTayoCart', JSON.stringify(cart));
}

// ============================================
// CART UI
// ============================================
function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) cartCount.textContent = totalItems;
    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        if (cartTotal) cartTotal.textContent = '₱0.00';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image"
                 onerror="this.style.background='linear-gradient(135deg,#FDBA74,#F97316)'">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₱${parseFloat(item.price).toFixed(2)} x ${item.quantity}</div>
                <div class="cart-item-qty">
                    <button onclick="updateCartItemQuantity(${item.id}, ${item.quantity - 1})">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartItemQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-remove" onclick="removeFromCart(${item.id})">Remove</div>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (cartTotal) cartTotal.textContent = `₱${total.toFixed(2)}`;
}

// ============================================
// CART SIDEBAR TOGGLE
// ============================================
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    if (cartSidebar) cartSidebar.classList.toggle('active');
    if (cartOverlay) cartOverlay.classList.toggle('active');
}

// ============================================
// CHECKOUT
// ============================================
function handleCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    saveCart();
    window.location.href = 'checkout.html';
}

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSearch();
        });
    }

    loadMenuFromDB();
});