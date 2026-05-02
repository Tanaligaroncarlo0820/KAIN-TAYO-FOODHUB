let DELIVERY_FEE = 50;
let DELIVERY_TIME = '30-45 minutes';

let cart = [];

// INIT
document.addEventListener('DOMContentLoaded', () => {
    loadOrderSettings().then(() => {
        loadCart();
        renderOrderSummary();
        calculateTotals();
    });
});

// FETCH SETTINGS FROM DB
function loadOrderSettings() {
   return fetch('admin/php/get_order_settings.php')
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                DELIVERY_FEE = parseFloat(data.delivery_fee) || 50;
                DELIVERY_TIME = data.delivery_time || '30-45 minutes';
            }
        })
        .catch(() => {
            DELIVERY_FEE = 50;
            DELIVERY_TIME = '30-45 minutes';
        });
}

// LOAD CART
function loadCart() {
    const saved = localStorage.getItem('kainTayoCart');
    if (saved) cart = JSON.parse(saved);
}

// RENDER ORDER SUMMARY
function renderOrderSummary() {
    const el = document.getElementById('summaryItems');
    if (!el) return;

    if (cart.length === 0) {
        el.innerHTML = '<p>Your cart is empty</p>';
        return;
    }

    el.innerHTML = cart.map(item => `
        <div>
            ${item.name} x${item.quantity} - ₱${(item.price * item.quantity).toFixed(2)}
        </div>
    `).join('');
}

// CALCULATE TOTALS
function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = subtotal + DELIVERY_FEE;

    document.getElementById('subtotal').textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById('deliveryFee').textContent = `₱${DELIVERY_FEE.toFixed(2)}`;
    document.getElementById('total').textContent = `₱${total.toFixed(2)}`;

    const timeEl = document.getElementById('deliveryTime');
    if (timeEl) timeEl.textContent = DELIVERY_TIME;
}

// SUBMIT
function handleSubmit(e) {
    e.preventDefault();

    const formData = new FormData(document.getElementById('checkoutForm'));

    const data = {
        fullName: formData.get('fullName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        notes: formData.get('notes'),
        paymentMethod: formData.get('paymentMethod')
    };

    processOrder(data);
}

// PROCESS ORDER (NO DELIVERY FEE SENT)
function processOrder(data) {
    const btn = document.querySelector('.submit-btn');
    btn.disabled = true;
    btn.textContent = 'Processing...';

    fetch('place_order.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ...data,
            cart: cart
        })
    })
    .then(res => res.json())
    .then(res => {
        if (res.success) {
            localStorage.removeItem('kainTayoCart');
            showSuccessModal(res.orderNumber);
        } else {
            alert(res.message);
        }

        btn.disabled = false;
        btn.textContent = 'Place Order';
    })
    .catch(() => {
        alert('Error placing order');
        btn.disabled = false;
        btn.textContent = 'Place Order';
    });
}