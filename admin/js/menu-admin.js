// ============================================
// MENU MANAGEMENT — JAVASCRIPT (FULLY FIXED)
// Location: lunawebsite/admin/js/menu-admin.js
// ============================================

let allMenuItems     = [];
let activeMenuFilter = 'all';

// ============================================
// LOAD MENU FROM DB
// ============================================
function loadMenu() {
    const grid = document.getElementById('menuAdminGrid');
    grid.innerHTML = '<div class="loading-text"><i class="fa fa-spinner fa-spin"></i> Loading menu items...</div>';

    fetch('php/get_menu.php')
        .then(r => r.json())
        .then(data => {
            if (!data.success) {
                grid.innerHTML = `<div class="loading-text" style="color:#EF4444;">Error: ${data.message}</div>`;
                return;
            }
            allMenuItems = data.items || [];
            updateStats();
            applyMenuFilter();
        })
        .catch(() => {
            grid.innerHTML = `<div class="loading-text" style="color:#EF4444;">Failed to load. Check connection.</div>`;
        });
}

// ============================================
// UPDATE STATS PILLS
// ============================================
function updateStats() {
    const total     = allMenuItems.length;
    const available = allMenuItems.filter(i => i.status === 'available').length;
    const soldOut   = allMenuItems.filter(i => i.status === 'soldout').length;

    document.getElementById('statAll').textContent       = total;
    document.getElementById('statAvailable').textContent = available;
    document.getElementById('statSoldOut').textContent   = soldOut;
}

// ============================================
// APPLY FILTER
// ============================================
function applyMenuFilter() {
    let filtered = allMenuItems;
    const search = document.getElementById('menuSearch')?.value.toLowerCase().trim() || '';

    if (activeMenuFilter === 'soldout') {
        filtered = allMenuItems.filter(i => i.status === 'soldout');
    } else if (activeMenuFilter !== 'all') {
        filtered = allMenuItems.filter(i => i.category === activeMenuFilter);
    }

    if (search) {
        filtered = filtered.filter(i =>
            i.name.toLowerCase().includes(search) ||
            i.description.toLowerCase().includes(search)
        );
    }
    renderMenu(filtered);
}

function filterMenu(cat, btn) {
    activeMenuFilter = cat;
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyMenuFilter();
}

function searchMenu() { applyMenuFilter(); }

// ============================================
// RENDER MENU CARDS
// ============================================
function renderMenu(items) {
    const grid = document.getElementById('menuAdminGrid');
    if (items.length === 0) {
        grid.innerHTML = '<div class="loading-text">No items found.</div>';
        return;
    }

    grid.innerHTML = items.map(item => {
        const isSoldOut = item.status === 'soldout';
        const isHidden  = item.available == 0;

        return `
        <div class="menu-admin-card ${isSoldOut ? 'is-soldout' : ''}">
            <div class="menu-admin-img-wrap">
                <img src="../${item.image || 'PICTURES/placeholder.png'}"
                     alt="${item.name}"
                     class="menu-admin-img"
                     onerror="this.style.background='linear-gradient(135deg,#FDBA74,#F97316)';this.removeAttribute('src')">
                <span class="card-status-badge ${isSoldOut ? 'soldout' : 'available'}">
                    ${isSoldOut ? '🚫 Sold Out' : '✅ Available'}
                </span>
            </div>
            <div class="menu-admin-body">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.3rem;gap:0.5rem;">
                    <div class="menu-admin-name">${item.name}</div>
                    ${isHidden ? '<span style="background:#F3F4F6;color:#6B7280;font-size:0.7rem;font-weight:700;padding:0.2rem 0.5rem;border-radius:20px;">HIDDEN</span>' : ''}
                </div>
                <div class="menu-admin-desc">${item.description}</div>
                <div style="font-size:0.78rem;color:#9CA3AF;margin-bottom:0.75rem;text-transform:capitalize;">
                    <i class="fa fa-tag"></i> ${item.category}
                </div>
                <div class="menu-admin-footer">
                    <div class="menu-admin-price">₱${parseFloat(item.price).toFixed(2)}</div>
                    <div class="menu-admin-actions">
                        <button class="action-btn edit" onclick="openEditModal(${item.id})" title="Edit">
                            <i class="fa fa-pen"></i>
                        </button>
                        <button class="action-btn delete" onclick="openDeleteModal(${item.id}, '${item.name.replace(/'/g, "\\'")}')" title="Delete">
                            <i class="fa fa-trash"></i>
                        </button>
                    </div>
                </div>
                ${isSoldOut
                    ? `<button class="status-toggle-btn mark-available" onclick="toggleStatus(${item.id}, 'available')">
                            <i class="fa fa-circle-check"></i> Mark as Available
                       </button>`
                    : `<button class="status-toggle-btn mark-soldout" onclick="toggleStatus(${item.id}, 'soldout')">
                            <i class="fa fa-ban"></i> Mark as Sold Out
                       </button>`
                }
            </div>
        </div>
        `;
    }).join('');
}

// ============================================
// TOGGLE SOLD OUT / AVAILABLE
// ============================================
function toggleStatus(id, newStatus) {
    const item  = allMenuItems.find(i => i.id == id);
    const label = newStatus === 'soldout' ? 'sold out' : 'available';
    if (!confirm(`Mark "${item?.name}" as ${label}?`)) return;

    fetch('php/toggle_menu_status.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ id, status: newStatus })
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            showToast(
                newStatus === 'soldout'
                    ? `"${item?.name}" marked as Sold Out`
                    : `"${item?.name}" is now Available`,
                newStatus === 'soldout' ? 'warning' : 'success'
            );
            loadMenu();
        } else {
            showToast(data.message || 'Failed to update status', 'error');
        }
    })
    .catch(() => showToast('Connection error', 'error'));
}

// ============================================
// IMAGE PREVIEW
// ============================================
function previewImage(input) {
    const preview  = document.getElementById('imagePreview');
    const img      = document.getElementById('previewImg');
    const filename = document.getElementById('previewFilename');
    const hidden   = document.getElementById('menuImage');

    if (input.files && input.files[0]) {
        const file   = input.files[0];
        const reader = new FileReader();
        reader.onload = (e) => {
            img.src               = e.target.result;
            preview.style.display = 'block';
            filename.textContent  = `Selected: ${file.name}`;
            hidden.value          = `PICTURES/${file.name}`;
        };
        reader.readAsDataURL(file);
    } else {
        preview.style.display = 'none';
        hidden.value          = '';
    }
}

// ============================================
// OPEN ADD MODAL
// ============================================
function openAddModal() {
    document.getElementById('menuModalTitle').innerHTML = '<i class="fa fa-plus"></i> Add New Menu Item';
    document.getElementById('menuItemId').value         = '';
    document.getElementById('menuName').value           = '';
    document.getElementById('menuCategory').value       = '';
    document.getElementById('menuDescription').value    = '';
    document.getElementById('menuPrice').value          = '';
    document.getElementById('menuImage').value          = '';
    document.getElementById('menuAvailable').value      = '1';
    document.getElementById('menuStatus').value         = 'available';

    // Reset file input and preview
    const fileInput = document.getElementById('menuImageFile');
    if (fileInput) fileInput.value = '';
    const preview = document.getElementById('imagePreview');
    if (preview) preview.style.display = 'none';

    // Reset save button
    const btn = document.getElementById('saveMenuBtn');
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa fa-save"></i> Save Item'; }

    document.getElementById('menuModal').style.display = 'flex';
}

// ============================================
// OPEN EDIT MODAL
// ============================================
function openEditModal(id) {
    const item = allMenuItems.find(i => i.id == id);
    if (!item) { showToast('Item not found', 'error'); return; }

    document.getElementById('menuModalTitle').innerHTML = '<i class="fa fa-pen"></i> Edit Menu Item';
    document.getElementById('menuItemId').value         = item.id;
    document.getElementById('menuName').value           = item.name;
    document.getElementById('menuCategory').value       = item.category;
    document.getElementById('menuDescription').value    = item.description;
    document.getElementById('menuPrice').value          = item.price;
    document.getElementById('menuImage').value          = item.image || '';
    document.getElementById('menuAvailable').value      = item.available;
    document.getElementById('menuStatus').value         = item.status || 'available';

    // Show existing image preview
    const preview = document.getElementById('imagePreview');
    const img     = document.getElementById('previewImg');
    const fname   = document.getElementById('previewFilename');
    if (item.image && preview && img && fname) {
        img.src               = `../${item.image}`;
        preview.style.display = 'block';
        fname.textContent     = `Current: ${item.image}`;
    } else if (preview) {
        preview.style.display = 'none';
    }

    // Reset file input
    const fileInput = document.getElementById('menuImageFile');
    if (fileInput) fileInput.value = '';

    // Reset save button
    const btn = document.getElementById('saveMenuBtn');
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa fa-save"></i> Save Item'; }

    document.getElementById('menuModal').style.display = 'flex';
}

// ============================================
// OPEN DELETE MODAL
// ============================================
function openDeleteModal(id, name) {
    document.getElementById('deleteItemId').value         = id;
    document.getElementById('deleteItemName').textContent = name;
    document.getElementById('deleteModal').style.display  = 'flex';
}

// ============================================
// SAVE MENU ITEM — MAIN FUNCTION (FIXED)
// ============================================
function saveMenuItem() {
    // Read all field values
    const id          = document.getElementById('menuItemId').value.trim();
    const name        = document.getElementById('menuName').value.trim();
    const category    = document.getElementById('menuCategory').value.trim();
    const description = document.getElementById('menuDescription').value.trim();
    const price       = document.getElementById('menuPrice').value.trim();
    const available   = document.getElementById('menuAvailable').value;
    const status      = document.getElementById('menuStatus').value;
    const imageHidden = document.getElementById('menuImage').value.trim();
    const fileInput   = document.getElementById('menuImageFile');

    // CLIENT-SIDE VALIDATION
    if (!name)        { showToast('Food name is required.', 'error'); return; }
    if (!category)    { showToast('Please select a category.', 'error'); return; }
    if (!description) { showToast('Description is required.', 'error'); return; }
    if (!price || parseFloat(price) <= 0) {
        showToast('Please enter a valid price greater than 0.', 'error'); return;
    }

    // Get save button by ID (more reliable than querySelector)
    const saveBtn = document.getElementById('saveMenuBtn');
    if (saveBtn) {
        saveBtn.disabled  = true;
        saveBtn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Saving...';
    }

    // CHECK IF NEW FILE SELECTED — upload first
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
        const formData = new FormData();
        formData.append('image', fileInput.files[0]);

        fetch('php/upload_menu_image.php', {
            method: 'POST',
            body:   formData
        })
        .then(r => r.json())
        .then(uploadResult => {
            if (!uploadResult.success) {
                showToast('Image upload failed: ' + (uploadResult.message || 'Unknown error'), 'error');
                if (saveBtn) {
                    saveBtn.disabled  = false;
                    saveBtn.innerHTML = '<i class="fa fa-save"></i> Save Item';
                }
                return;
            }
            // Upload OK — save item with new image path
            doSaveMenuItem(id, name, category, description, price, uploadResult.path, available, status, saveBtn);
        })
        .catch(() => {
            showToast('Image upload failed. Check server.', 'error');
            if (saveBtn) {
                saveBtn.disabled  = false;
                saveBtn.innerHTML = '<i class="fa fa-save"></i> Save Item';
            }
        });

    } else {
        // No new file — save with existing image path
        doSaveMenuItem(id, name, category, description, price, imageHidden, available, status, saveBtn);
    }
}

// ============================================
// DO ACTUAL SAVE TO DATABASE
// ============================================
function doSaveMenuItem(id, name, category, description, price, image, available, status, saveBtn) {
    const payload = {
        id:          id,
        name:        name,
        category:    category,
        description: description,
        price:       parseFloat(price),
        image:       image,
        available:   parseInt(available),
        status:      status
    };

    fetch('php/save_menu_item.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload)
    })
    .then(r => {
        // Check if response is actually JSON
        const contentType = r.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            return r.text().then(text => {
                throw new Error('Server returned non-JSON: ' + text.substring(0, 200));
            });
        }
        return r.json();
    })
    .then(data => {
        if (saveBtn) {
            saveBtn.disabled  = false;
            saveBtn.innerHTML = '<i class="fa fa-save"></i> Save Item';
        }

        if (data.success) {
            showToast(data.message || (id ? 'Item updated!' : 'Item added!'), 'success');
            closeModal('menuModal');
            loadMenu();
        } else {
            showToast(data.message || 'Failed to save. Check all fields.', 'error');
        }
    })
    .catch(err => {
        if (saveBtn) {
            saveBtn.disabled  = false;
            saveBtn.innerHTML = '<i class="fa fa-save"></i> Save Item';
        }
        showToast('Error: ' + err.message, 'error');
        console.error('saveMenuItem error:', err);
    });
}

// ============================================
// CONFIRM DELETE
// ============================================
function confirmDelete() {
    const id   = document.getElementById('deleteItemId').value;
    const item = allMenuItems.find(i => i.id == id);

    fetch('php/delete_menu_item.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ id })
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            showToast(`"${item?.name}" deleted from menu.`, 'success');
            closeModal('deleteModal');
            loadMenu();
        } else {
            showToast(data.message || 'Failed to delete.', 'error');
        }
    })
    .catch(() => showToast('Connection error.', 'error'));
}

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', loadMenu);