// ============================================
// ORDERS — JAVASCRIPT
// ============================================

let allOrders    = [];
let activeFilter = 'all';

function loadOrders() {
    fetch('php/get_orders.php')
        .then(r => r.json())
        .then(data => {
            allOrders = data.orders || [];
            applyOrderFilter();
        })
        .catch(() => showToast('Failed to load orders', 'error'));
}

function applyOrderFilter() {
    let filtered = allOrders;
    if (activeFilter !== 'all') {
        filtered = allOrders.filter(o => o.status === activeFilter);
    }
    const search = document.getElementById('orderSearch')?.value.toLowerCase().trim() || '';
    if (search) {
        filtered = filtered.filter(o =>
            o.order_number.toLowerCase().includes(search) ||
            o.full_name.toLowerCase().includes(search)
        );
    }
    renderOrders(filtered);
}

function filterOrders(status, btn) {
    activeFilter = status;
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyOrderFilter();
}

function searchOrders() { applyOrderFilter(); }

function renderOrders(orders) {
    const tbody = document.getElementById('ordersTable');
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty-row">No orders found.</td></tr>';
        return;
    }
    tbody.innerHTML = orders.map(o => `
        <tr>
            <td><strong>${o.order_number}</strong></td>
            <td>${o.full_name}</td>
            <td>${o.phone}</td>
            <td>${o.item_count || '—'} item(s)</td>
            <td>${formatCurrency(o.total)}</td>
            <td>${formatPayment(o.payment_method)}</td>
            <td>${formatDate(o.created_at)}</td>
            <td>${statusBadge(o.status)}</td>
            <td>
                <button class="action-btn view" onclick="viewOrder('${o.order_number}')" title="View Details">
                    <i class="fa fa-eye"></i>
                </button>
                <select class="status-select" onchange="updateStatus('${o.order_number}', this.value)" title="Update Status">
                    <option value="placed"    ${o.status==='placed'    ? 'selected':''}>Placed</option>
                    <option value="preparing" ${o.status==='preparing' ? 'selected':''}>Preparing</option>
                    <option value="cooking"   ${o.status==='cooking'   ? 'selected':''}>Cooking</option>
                    <option value="ready"     ${o.status==='ready'     ? 'selected':''}>Ready</option>
                    <option value="delivered" ${o.status==='delivered' ? 'selected':''}>Delivered</option>
                </select>
            </td>
        </tr>
    `).join('');
}

function updateStatus(orderNumber, status) {
    fetch('php/update_order_status.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_number: orderNumber, status: status })
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            showToast(`Order ${orderNumber} updated to "${status}"`, 'success');
            loadOrders();
        } else {
            showToast('Failed to update status', 'error');
        }
    })
    .catch(() => showToast('Connection error', 'error'));
}

function viewOrder(orderNumber) {
    fetch(`php/get_order_detail.php?order_number=${encodeURIComponent(orderNumber)}`)
        .then(r => r.json())
        .then(data => {
            if (!data.success) { showToast('Order not found', 'error'); return; }
            const o = data.order;
            document.getElementById('orderModalBody').innerHTML = `
                <div class="order-detail-grid">
                    <div class="order-detail-row"><label>Order Number</label><span>${o.order_number}</span></div>
                    <div class="order-detail-row"><label>Status</label><span>${statusBadge(o.status)}</span></div>
                    <div class="order-detail-row"><label>Customer</label><span>${o.full_name}</span></div>
                    <div class="order-detail-row"><label>Email</label><span>${o.email}</span></div>
                    <div class="order-detail-row"><label>Phone</label><span>${o.phone}</span></div>
                    <div class="order-detail-row"><label>Payment</label><span>${formatPayment(o.payment_method)}</span></div>
                    <div class="order-detail-row" style="grid-column:1/-1"><label>Address</label><span>${o.address}</span></div>
                    ${o.notes ? `<div class="order-detail-row" style="grid-column:1/-1"><label>Notes</label><span>${o.notes}</span></div>` : ''}
                    <div class="order-detail-row"><label>Date & Time</label><span>${formatDate(o.created_at)}</span></div>
                </div>
                <div class="order-items-list">
                    <h4>Ordered Items</h4>
                    ${o.items.map(item => `
                        <div class="order-item-row">
                            <span>${item.quantity}x ${item.name}</span>
                            <span>₱${parseFloat(item.price).toFixed(2)} each</span>
                            <span>${formatCurrency(item.subtotal)}</span>
                        </div>
                    `).join('')}
                    <div class="order-item-row">
                        <span>Delivery Fee</span><span></span>
                        <span>${formatCurrency(o.delivery_fee)}</span>
                    </div>
                    <div class="order-total-row">
                        <span>TOTAL</span>
                        <span>${formatCurrency(o.total)}</span>
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="btn-secondary" onclick="closeModal('orderModal')">Close</button>
                    <select class="status-select" onchange="updateStatus('${o.order_number}', this.value)">
                        <option value="placed"    ${o.status==='placed'    ? 'selected':''}>Placed</option>
                        <option value="preparing" ${o.status==='preparing' ? 'selected':''}>Preparing</option>
                        <option value="cooking"   ${o.status==='cooking'   ? 'selected':''}>Cooking</option>
                        <option value="ready"     ${o.status==='ready'     ? 'selected':''}>Ready</option>
                        <option value="delivered" ${o.status==='delivered' ? 'selected':''}>Delivered</option>
                    </select>
                </div>
            `;
            document.getElementById('orderModal').style.display = 'flex';
        })
        .catch(() => showToast('Failed to load order details', 'error'));
}

document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
    setInterval(loadOrders, 30000);
});