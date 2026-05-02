// ============================================
// DASHBOARD — JAVASCRIPT
// ============================================

function loadDashboard() {
    fetch('php/get_dashboard.php')
        .then(r => r.json())
        .then(data => {
            document.getElementById('totalOrders').textContent    = data.total_today      || 0;
            document.getElementById('pendingOrders').textContent  = data.pending          || 0;
            document.getElementById('preparingOrders').textContent = data.preparing       || 0;
            document.getElementById('completedOrders').textContent = data.delivered       || 0;
            document.getElementById('totalSales').textContent     = formatCurrency(data.sales_today || 0);

            // Breakdown
            document.getElementById('bPlaced').textContent    = data.placed    || 0;
            document.getElementById('bPreparing').textContent = data.preparing || 0;
            document.getElementById('bCooking').textContent   = data.cooking   || 0;
            document.getElementById('bReady').textContent     = data.ready     || 0;
            document.getElementById('bDelivered').textContent = data.delivered || 0;

            // Recent orders
            renderRecentOrders(data.recent_orders || []);

            // Top items
            renderTopItems(data.top_items || []);
        })
        .catch(() => showToast('Failed to load dashboard data', 'error'));
}

function renderRecentOrders(orders) {
    const tbody = document.getElementById('recentOrdersTable');
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No orders today yet.</td></tr>';
        return;
    }
    tbody.innerHTML = orders.map(o => `
        <tr>
            <td><strong>${o.order_number}</strong></td>
            <td>${o.full_name}</td>
            <td>${o.item_count || '—'} item(s)</td>
            <td>${formatCurrency(o.total)}</td>
            <td>${formatDate(o.created_at)}</td>
            <td>${statusBadge(o.status)}</td>
            <td>
                <select class="status-select" onchange="updateOrderStatus('${o.order_number}', this.value)">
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

function renderTopItems(items) {
    const el = document.getElementById('topItems');
    if (items.length === 0) {
        el.innerHTML = '<p class="loading-text">No data yet.</p>';
        return;
    }
    el.innerHTML = items.map((item, i) => `
        <div class="top-item">
            <div class="top-item-rank">${i + 1}</div>
            <div class="top-item-info">
                <div class="top-item-name">${item.name}</div>
                <div class="top-item-count">${item.total_qty} orders</div>
            </div>
            <strong>${formatCurrency(item.revenue)}</strong>
        </div>
    `).join('');
}

function updateOrderStatus(orderNumber, status) {
    fetch('php/update_order_status.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_number: orderNumber, status: status })
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            showToast(`Order ${orderNumber} → ${status}`, 'success');
            loadDashboard();
        } else {
            showToast('Failed to update status', 'error');
        }
    })
    .catch(() => showToast('Connection error', 'error'));
}

document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
    setInterval(loadDashboard, 30000); // auto refresh every 30s
});