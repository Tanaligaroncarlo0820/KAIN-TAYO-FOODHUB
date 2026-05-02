// ============================================
// USER MANAGEMENT — JAVASCRIPT (FULL UPDATE)
// ============================================

let allAdmins    = [];
let allCustomers = [];
let currentAdminId = null; // logged-in admin's own ID

// ============================================
// LOAD ALL USERS
// ============================================
function loadUsers() {
    // Reset tables to loading state
    document.getElementById('adminsTable').innerHTML =
        '<tr><td colspan="7" class="empty-row"><i class="fa fa-spinner fa-spin"></i> Loading...</td></tr>';
    document.getElementById('customersTable').innerHTML =
        '<tr><td colspan="7" class="empty-row"><i class="fa fa-spinner fa-spin"></i> Loading...</td></tr>';

    fetch('php/get_users.php')
        .then(r => r.json())
        .then(data => {
            if (!data.success) {
                showToast('Failed to load users: ' + (data.message || 'Unknown error'), 'error');
                return;
            }

            allAdmins    = data.staff     || [];
            allCustomers = data.customers || [];

            // Get current admin ID from session
            currentAdminId = data.current_admin_id || null;

            updateStats();
            renderAdmins(allAdmins);
            renderCustomers(allCustomers);
        })
        .catch(err => {
            showToast('Connection error. Please refresh.', 'error');
            document.getElementById('adminsTable').innerHTML =
                '<tr><td colspan="7" class="empty-row" style="color:#EF4444;">Failed to load. Check connection.</td></tr>';
            document.getElementById('customersTable').innerHTML =
                '<tr><td colspan="7" class="empty-row" style="color:#EF4444;">Failed to load. Check connection.</td></tr>';
        });
}

// ============================================
// UPDATE STATS
// ============================================
function updateStats() {
    const totalAdmins    = allAdmins.length;
    const totalCustomers = allCustomers.length;
    const total          = totalAdmins + totalCustomers;

    document.getElementById('statTotal').textContent     = total;
    document.getElementById('statAdmins').textContent    = totalAdmins;
    document.getElementById('statCustomers').textContent = totalCustomers;
    document.getElementById('adminCount').textContent    = totalAdmins;
    document.getElementById('customerCount').textContent = totalCustomers;
}

// ============================================
// RENDER ADMIN TABLE
// ============================================
function renderAdmins(admins) {
    const tbody = document.getElementById('adminsTable');

    if (admins.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No admin accounts found.</td></tr>';
        return;
    }

    tbody.innerHTML = admins.map(u => {
        const isSelf    = currentAdminId && parseInt(u.id) === parseInt(currentAdminId);
        const nameLabel = isSelf
            ? `${u.full_name} <span class="you-badge">YOU</span>`
            : u.full_name;

        return `
        <tr>
            <td>${u.id}</td>
            <td>
                <div class="name-cell">
                    <div class="admin-avatar-sm">${u.full_name.charAt(0).toUpperCase()}</div>
                    <span>${nameLabel}</span>
                </div>
            </td>
            <td>${u.email || '—'}</td>
            <td>${u.username}</td>
            <td><span class="role-badge admin"><i class="fa fa-user-shield"></i> Admin</span></td>
            <td>${formatDateOnly(u.created_at)}</td>
            <td>
                <button class="action-btn edit"
                        onclick="openEditAdminModal(${u.id})"
                        title="Edit Admin">
                    <i class="fa fa-pen"></i>
                </button>
                <button class="action-btn delete"
                        onclick="openDeleteModal(${u.id}, '${escapeStr(u.full_name)}', 'admin')"
                        title="Delete Admin"
                        ${isSelf ? 'disabled style="opacity:0.4;cursor:not-allowed;" title="Cannot delete your own account"' : ''}>
                    <i class="fa fa-trash"></i>
                </button>
            </td>
        </tr>
        `;
    }).join('');
}

// ============================================
// RENDER CUSTOMERS TABLE
// ============================================
function renderCustomers(customers) {
    const tbody = document.getElementById('customersTable');

    if (customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No registered customers yet.</td></tr>';
        return;
    }

    tbody.innerHTML = customers.map(c => `
        <tr>
            <td>${c.user_id}</td>
            <td>
                <div class="name-cell">
                    <div class="cust-avatar">${c.full_name.charAt(0).toUpperCase()}</div>
                    <span>${c.full_name}</span>
                </div>
            </td>
            <td>${c.email}</td>
            <td>${c.phone || '—'}</td>
            <td>${formatDateOnly(c.created_at)}</td>
            <td>
                <span style="background:rgba(59,130,246,0.1);color:#2563EB;padding:0.2rem 0.6rem;border-radius:20px;font-size:0.78rem;font-weight:700;">
                    ${c.total_orders || 0} orders
                </span>
            </td>
            <td>
                <button class="action-btn edit"
                        onclick="openEditCustomerModal(${c.user_id})"
                        title="Edit Customer">
                    <i class="fa fa-pen"></i>
                </button>
                <button class="action-btn delete"
                        onclick="openDeleteModal(${c.user_id}, '${escapeStr(c.full_name)}', 'customer')"
                        title="Delete Customer">
                    <i class="fa fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// ============================================
// SEARCH
// ============================================
function searchAdmins() {
    const q = document.getElementById('adminSearch')?.value.toLowerCase() || '';
    renderAdmins(allAdmins.filter(u =>
        u.full_name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)  ||
        (u.email || '').toLowerCase().includes(q)
    ));
}

function searchCustomers() {
    const q = document.getElementById('customerSearch')?.value.toLowerCase() || '';
    renderCustomers(allCustomers.filter(c =>
        c.full_name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)     ||
        (c.phone || '').toLowerCase().includes(q)
    ));
}

// ============================================
// OPEN ADD ADMIN MODAL
// ============================================
function openAddAdminModal() {
    document.getElementById('adminModalTitle').innerHTML =
        '<i class="fa fa-user-shield"></i> Add Admin Account';
    document.getElementById('adminId').value              = '';
    document.getElementById('adminFullName').value        = '';
    document.getElementById('adminUsername').value        = '';
    document.getElementById('adminEmail').value           = '';
    document.getElementById('adminPassword').value        = '';
    document.getElementById('adminPasswordConfirm').value = '';
    document.getElementById('pwMatchHint').textContent    = '';
    document.getElementById('pwMatchHint').className      = 'pw-match-hint';
    document.getElementById('adminPwHint').style.display  = 'none';
    document.getElementById('pwLabel').textContent        = 'Password *';
    document.getElementById('adminModal').style.display   = 'flex';
}

// ============================================
// OPEN EDIT ADMIN MODAL
// ============================================
function openEditAdminModal(id) {
    const u = allAdmins.find(a => a.id == id);
    if (!u) return;

    document.getElementById('adminModalTitle').innerHTML =
        '<i class="fa fa-pen"></i> Edit Admin Account';
    document.getElementById('adminId').value              = u.id;
    document.getElementById('adminFullName').value        = u.full_name;
    document.getElementById('adminUsername').value        = u.username;
    document.getElementById('adminEmail').value           = u.email || '';
    document.getElementById('adminPassword').value        = '';
    document.getElementById('adminPasswordConfirm').value = '';
    document.getElementById('pwMatchHint').textContent    = '';
    document.getElementById('pwMatchHint').className      = 'pw-match-hint';
    document.getElementById('adminPwHint').style.display  = 'block';
    document.getElementById('pwLabel').textContent        = 'New Password';
    document.getElementById('adminModal').style.display   = 'flex';
}

// ============================================
// OPEN EDIT CUSTOMER MODAL
// ============================================
function openEditCustomerModal(id) {
    const c = allCustomers.find(c => c.user_id == id);
    if (!c) return;

    document.getElementById('customerModalTitle').innerHTML =
        '<i class="fa fa-user-pen"></i> Edit Customer';
    document.getElementById('customerId').value    = c.user_id;
    document.getElementById('customerName').value  = c.full_name;
    document.getElementById('customerEmail').value = c.email;
    document.getElementById('customerPhone').value = c.phone || '';
    document.getElementById('customerModal').style.display = 'flex';
}

// ============================================
// OPEN DELETE MODAL
// ============================================
function openDeleteModal(id, name, type) {
    document.getElementById('deleteTargetId').value   = id;
    document.getElementById('deleteTargetName').textContent = name;
    document.getElementById('deleteTargetType').value = type;

    if (type === 'admin') {
        document.getElementById('deleteWarningText').innerHTML =
            '⚠️ This will permanently remove this admin account. They will no longer be able to log in.';
    } else {
        document.getElementById('deleteWarningText').innerHTML =
            '⚠️ This will permanently remove this customer account and all their data. Their order history will remain.';
    }

    document.getElementById('deleteModal').style.display = 'flex';
}

// ============================================
// CONFIRM DELETE
// ============================================
function confirmDelete() {
    const id   = document.getElementById('deleteTargetId').value;
    const type = document.getElementById('deleteTargetType').value;
    const name = document.getElementById('deleteTargetName').textContent;

    const btn = document.getElementById('confirmDeleteBtn');
    btn.disabled    = true;
    btn.textContent = 'Deleting...';

    const endpoint = type === 'admin'
        ? 'php/delete_user.php'
        : 'php/delete_customer.php';

    const payload = type === 'admin'
        ? { id: id }
        : { user_id: id };

    fetch(endpoint, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload)
    })
    .then(r => r.json())
    .then(data => {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa fa-trash"></i> Delete';

        if (data.success) {
            showToast(`"${name}" deleted successfully.`, 'success');
            closeModal('deleteModal');
            loadUsers();
        } else {
            showToast(data.message || 'Failed to delete.', 'error');
        }
    })
    .catch(() => {
        btn.disabled  = false;
        btn.innerHTML = '<i class="fa fa-trash"></i> Delete';
        showToast('Connection error.', 'error');
    });
}

// ============================================
// SAVE ADMIN (ADD or EDIT)
// ============================================
function saveAdmin() {
    const id       = document.getElementById('adminId').value;
    const name     = document.getElementById('adminFullName').value.trim();
    const username = document.getElementById('adminUsername').value.trim();
    const email    = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    const confirm  = document.getElementById('adminPasswordConfirm').value;

    // Validation
    if (!name)     { showToast('Full name is required.', 'error'); return; }
    if (!username) { showToast('Username is required.', 'error'); return; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Valid email address is required.', 'error'); return;
    }
    if (!id && !password) {
        showToast('Password is required for new accounts.', 'error'); return;
    }
    if (password && password.length < 8) {
        showToast('Password must be at least 8 characters.', 'error'); return;
    }
    if (password && password !== confirm) {
        showToast('Passwords do not match.', 'error'); return;
    }

    const btn = document.getElementById('saveAdminBtn');
    btn.disabled    = true;
    btn.textContent = 'Saving...';

    fetch('php/save_user.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
            id,
            full_name: name,
            username,
            email,
            password,
            role: 'admin'
        })
    })
    .then(r => r.json())
    .then(data => {
        btn.disabled  = false;
        btn.innerHTML = '<i class="fa fa-save"></i> Save Account';

        if (data.success) {
            showToast(id ? `Admin "${name}" updated!` : `Admin "${name}" added!`, 'success');
            closeModal('adminModal');
            loadUsers();
        } else {
            showToast(data.message || 'Failed to save.', 'error');
        }
    })
    .catch(() => {
        btn.disabled  = false;
        btn.innerHTML = '<i class="fa fa-save"></i> Save Account';
        showToast('Connection error.', 'error');
    });
}

// ============================================
// SAVE CUSTOMER (EDIT ONLY)
// ============================================
function saveCustomer() {
    const id    = document.getElementById('customerId').value;
    const name  = document.getElementById('customerName').value.trim();
    const email = document.getElementById('customerEmail').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();

    if (!name)  { showToast('Full name is required.', 'error'); return; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Valid email address is required.', 'error'); return;
    }
    if (!phone || !/^(\+63|0)[0-9]{10}$/.test(phone)) {
        showToast('Valid PH phone number is required (e.g. 09123456789).', 'error'); return;
    }

    const btn = document.getElementById('saveCustomerBtn');
    btn.disabled    = true;
    btn.textContent = 'Saving...';

    fetch('php/save_customer.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ user_id: id, full_name: name, email, phone })
    })
    .then(r => r.json())
    .then(data => {
        btn.disabled  = false;
        btn.innerHTML = '<i class="fa fa-save"></i> Save Changes';

        if (data.success) {
            showToast(`Customer "${name}" updated!`, 'success');
            closeModal('customerModal');
            loadUsers();
        } else {
            showToast(data.message || 'Failed to save.', 'error');
        }
    })
    .catch(() => {
        btn.disabled  = false;
        btn.innerHTML = '<i class="fa fa-save"></i> Save Changes';
        showToast('Connection error.', 'error');
    });
}

// ============================================
// HELPERS
// ============================================
function togglePw(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon  = btn.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

function checkPwMatch() {
    const pw      = document.getElementById('adminPassword').value;
    const confirm = document.getElementById('adminPasswordConfirm').value;
    const hint    = document.getElementById('pwMatchHint');

    if (!pw && !confirm) { hint.textContent = ''; hint.className = 'pw-match-hint'; return; }
    if (!confirm)        { hint.textContent = ''; return; }

    if (pw === confirm) {
        hint.textContent = '✓ Passwords match';
        hint.className   = 'pw-match-hint match';
    } else {
        hint.textContent = '✕ Passwords do not match';
        hint.className   = 'pw-match-hint nomatch';
    }
}

function escapeStr(str) {
    return (str || '').replace(/'/g, "\\'").replace(/"/g, '\\"');
}

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', loadUsers);