// ============================================
// SALES — JAVASCRIPT
// ============================================

let allTransactions = [];

function loadSales() {
    const date = document.getElementById('dateFilter')?.value || '';
    fetch(`php/get_sales.php?date=${date}`)
        .then(r => r.json())
        .then(data => {
            document.getElementById('salesToday').textContent    = formatCurrency(data.sales_today  || 0);
            document.getElementById('completedToday').textContent = data.completed_today || 0;
            document.getElementById('salesWeek').textContent     = formatCurrency(data.sales_week   || 0);
            document.getElementById('salesMonth').textContent    = formatCurrency(data.sales_month  || 0);
            renderDailySummary(data.daily_summary || []);
            allTransactions = data.transactions || [];
            renderTransactions(allTransactions);
        })
        .catch(() => showToast('Failed to load sales data', 'error'));
}

function renderDailySummary(rows) {
    const tbody = document.getElementById('dailySalesTable');
    if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-row">No data available.</td></tr>';
        return;
    }
    tbody.innerHTML = rows.map(r => `
        <tr>
            <td>${formatDateOnly(r.date)}</td>
            <td>${r.total_orders}</td>
            <td>${r.completed}</td>
            <td>${formatCurrency(r.revenue)}</td>
            <td>${r.total_orders > 0 ? formatCurrency(r.revenue / r.total_orders) : '₱0.00'}</td>
        </tr>
    `).join('');
}

function renderTransactions(rows) {
    const tbody = document.getElementById('transactionsTable');
    if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-row">No transactions found.</td></tr>';
        return;
    }
    tbody.innerHTML = rows.map(r => `
        <tr>
            <td><strong>${r.order_number}</strong></td>
            <td>${r.full_name}</td>
            <td>${formatPayment(r.payment_method)}</td>
            <td>${formatCurrency(r.subtotal)}</td>
            <td>${formatCurrency(r.delivery_fee)}</td>
            <td><strong>${formatCurrency(r.total)}</strong></td>
            <td>${formatDate(r.created_at)}</td>
            <td>${statusBadge(r.status)}</td>
        </tr>
    `).join('');
}

function searchSales() {
    const q = document.getElementById('salesSearch')?.value.toLowerCase().trim() || '';
    const filtered = allTransactions.filter(r =>
        r.order_number.toLowerCase().includes(q) ||
        r.full_name.toLowerCase().includes(q)
    );
    renderTransactions(filtered);
}

document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('dateFilter');
    if (dateInput) dateInput.value = today;
    loadSales();
});