// ============================================
// AUTO LOAD LATEST ORDER (NEW)
// ============================================
document.addEventListener('DOMContentLoaded', autoLoadLatestOrder);

function autoLoadLatestOrder() {
    fetch('get_latest_order.php')
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                displayOrder(result.order);
            }
        })
        .catch(() => {
            console.log('No auto order loaded');
        });
}

// ============================================
// EXISTING MANUAL TRACK (UNCHANGED LOGIC)
// ============================================
function trackOrder() {
    const orderNumberInput = document.getElementById('orderNumberInput');
    const orderNum         = orderNumberInput.value.trim().toUpperCase();
    const orderError       = document.getElementById('orderError');

    if (!orderNum) {
        orderError.textContent = 'Please enter your order number.';
        return;
    }

    orderError.textContent = '';

    const trackBtn = document.querySelector('.track-btn');
    trackBtn.textContent = 'Searching...';
    trackBtn.disabled    = true;

    fetch(`get_order.php?order_number=${encodeURIComponent(orderNum)}`)
        .then(res => res.json())
        .then(result => {
            trackBtn.textContent = 'Track';
            trackBtn.disabled    = false;

            if (!result.success) {
                orderError.textContent = result.message;
                return;
            }

            displayOrder(result.order);
        })
        .catch(() => {
            trackBtn.textContent = 'Track';
            trackBtn.disabled    = false;
            orderError.textContent = 'Something went wrong.';
        });
}

// ============================================
// COMMON DISPLAY FUNCTION (NEW)
// ============================================
function displayOrder(order) {

    document.getElementById('displayOrderNumber').textContent = order.orderNumber;
    document.getElementById('displayName').textContent        = order.fullName;
    document.getElementById('displayEmail').textContent       = order.email;
    document.getElementById('displayPhone').textContent       = order.phone;
    document.getElementById('displayAddress').textContent     = order.address;
    document.getElementById('displayPayment').textContent     = formatPayment(order.paymentMethod);
    document.getElementById('displayTotal').textContent       = `₱${parseFloat(order.total).toFixed(2)}`;
    document.getElementById('displayDate').textContent        = formatDate(order.createdAt);

    // Items
    const itemsList = document.getElementById('displayItems');
    itemsList.innerHTML = order.items.map(item => `
        <li>${item.quantity}x ${item.name} — ₱${parseFloat(item.subtotal).toFixed(2)}</li>
    `).join('');

    // Status steps
    const statusMap = {
        'placed':    1,
        'preparing': 2,
        'cooking':   3,
        'ready':     4,
        'delivered': 5
    };

    const statusIndex = statusMap[order.status] || 1;

    for (let i = 1; i <= 5; i++) {
        const stepEl = document.getElementById(`step${i}`);
        if (i <= statusIndex) {
            stepEl.classList.add('active');
        } else {
            stepEl.classList.remove('active');
        }
    }

    document.getElementById('trackStatusSection').style.display = 'block';
}

// ============================================
// RESET + HELPERS (UNCHANGED)
// ============================================
function resetTrack() {
    document.getElementById('trackStatusSection').style.display = 'none';
    document.getElementById('orderNumberInput').value           = '';
    document.getElementById('orderError').textContent           = '';
}

function formatPayment(method) {
    const map = { cod: 'Cash on Delivery', card: 'Credit/Debit Card', gcash: 'GCash' };
    return map[method] || method;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleString('en-PH', {
        year:   'numeric',
        month:  'long',
        day:    'numeric',
        hour:   '2-digit',
        minute: '2-digit'
    });
}