// ============================================
// ADMIN — SHARED UTILITIES JS
// ============================================

// ---- SIDEBAR TOGGLE ----
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const main    = document.getElementById('mainContent');
    sidebar.classList.toggle('open');
    if (window.innerWidth > 768) {
        main.style.marginLeft = sidebar.classList.contains('open') ? '0' : 'var(--sidebar-width, 260px)';
    }
}

// ---- TOAST NOTIFICATION ----
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent  = message;
    toast.className    = `toast ${type} show`;
    setTimeout(() => { toast.classList.remove('show'); }, 3500);
}

// ---- MODAL CLOSE ----
function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.style.display = 'none';
}

// Close modal on overlay click
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.style.display = 'none';
    }
});

// ---- FORMAT CURRENCY ----
function formatCurrency(amount) {
    return '₱' + parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// ---- FORMAT DATE ----
function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
         + ' ' + d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
}

function formatDateOnly(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ---- FORMAT PAYMENT ----
function formatPayment(method) {
    const map = { cod: 'Cash on Delivery', card: 'Credit/Debit Card', gcash: 'GCash' };
    return map[method] || method;
}

// ---- STATUS BADGE HTML ----
function statusBadge(status) {
    return `<span class="status-badge ${status}">${status}</span>`;
}

// ---- CURRENT DATE ----
function setCurrentDate() {
    const el = document.getElementById('currentDate');
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleDateString('en-PH', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
}

// ---- LOAD ADMIN INFO FROM SESSION ----
function loadAdminInfo() {
    fetch('php/get_session.php')
        .then(r => r.json())
        .then(data => {
            if (data.name) {
                const nameEl   = document.getElementById('adminName');
                const roleEl   = document.getElementById('adminRole');
                const avatarEl = document.getElementById('adminAvatar');
                if (nameEl)   nameEl.textContent   = data.name;
                if (roleEl)   roleEl.textContent   = data.role || 'Staff';
                if (avatarEl) avatarEl.textContent = data.name.charAt(0).toUpperCase();
            }
        })
        .catch(() => {});
}

// ---- LOAD PENDING BADGE ----
function loadPendingBadge() {
    fetch('php/get_pending_count.php')
        .then(r => r.json())
        .then(data => {
            const badge = document.getElementById('pendingBadge');
            if (badge) {
                badge.textContent    = data.count || 0;
                badge.style.display  = data.count > 0 ? 'inline-block' : 'none';
            }
        })
        .catch(() => {});
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
    setCurrentDate();
    loadAdminInfo();
    loadPendingBadge();
    setInterval(loadPendingBadge, 30000);
});
