// ============================================
// settings.js — FIXED
// Location: lunawebsite/admin/js/settings.js
// ============================================

// ============================================
// SAVE GENERAL SETTINGS
// ============================================
function saveGeneralSettings() {
    const data = {
        hub_name:    document.getElementById('hubName').value.trim(),
        hub_contact: document.getElementById('hubContact').value.trim(),
        hub_email:   document.getElementById('hubEmail').value.trim(),
        hub_address: document.getElementById('hubAddress').value.trim(),
    };
    if (!data.hub_name) { showToast('Hub name is required.', 'error'); return; }

    fetch('php/save_settings.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ type: 'general', ...data })
    })
    .then(r => r.json())
    .then(d => showToast(d.message || (d.success ? 'Saved!' : 'Failed'), d.success ? 'success' : 'error'))
    .catch(() => showToast('Connection error.', 'error'));
}

// ============================================
// SAVE OPERATING HOURS
// ============================================
function saveHours() {
    const rows  = document.querySelectorAll('.hours-row');
    const days  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const hours = {};
    rows.forEach((row, i) => {
        hours[days[i]] = row.querySelector('input').value.trim();
    });

    fetch('php/save_settings.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ type: 'hours', hours })
    })
    .then(r => r.json())
    .then(d => showToast(d.message || (d.success ? 'Hours saved!' : 'Failed'), d.success ? 'success' : 'error'))
    .catch(() => showToast('Connection error.', 'error'));
}

// ============================================
// SAVE ORDER SETTINGS — WITH LIVE PREVIEW
// ============================================
function saveOrderSettings() {
    const feeInput      = document.getElementById('deliveryFee');
    const timeInput     = document.getElementById('deliveryTime');
    const intervalInput = document.getElementById('refreshInterval');

    const delivery_fee     = parseFloat(feeInput.value);
    const delivery_time    = timeInput.value.trim();
    const refresh_interval = parseInt(intervalInput.value);

    // Client-side validation
    if (isNaN(delivery_fee) || delivery_fee < 0) {
        showToast('Delivery fee must be 0 or more.', 'error');
        feeInput.focus();
        return;
    }
    if (!delivery_time) {
        showToast('Delivery time is required.', 'error');
        timeInput.focus();
        return;
    }
    if (isNaN(refresh_interval) || refresh_interval < 10) {
        showToast('Refresh interval must be at least 10 seconds.', 'error');
        intervalInput.focus();
        return;
    }

    // Disable button while saving
    const btn = document.querySelector('[onclick="saveOrderSettings()"]');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Saving...'; }

    fetch('php/save_settings.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
            type:             'order',
            delivery_fee:     delivery_fee,
            delivery_time:    delivery_time,
            refresh_interval: refresh_interval
        })
    })
    .then(r => r.json())
    .then(d => {
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa fa-save"></i> Save Settings'; }

        if (d.success) {
            showToast(
                `✅ Saved! Delivery fee: ₱${parseFloat(d.delivery_fee).toFixed(2)} | Time: ${d.delivery_time}`,
                'success'
            );

            // Update the live preview badge if it exists
            const previewFee = document.getElementById('previewDeliveryFee');
            const previewTime = document.getElementById('previewDeliveryTime');
            if (previewFee)  previewFee.textContent  = `₱${parseFloat(d.delivery_fee).toFixed(2)}`;
            if (previewTime) previewTime.textContent  = d.delivery_time;
        } else {
            showToast(d.message || 'Failed to save.', 'error');
        }
    })
    .catch(() => {
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa fa-save"></i> Save Settings'; }
        showToast('Connection error.', 'error');
    });
}

// ============================================
// CHANGE PASSWORD
// ============================================
function changePassword() {
    const current = document.getElementById('currentPw').value;
    const newPw   = document.getElementById('newPw').value;
    const confirm = document.getElementById('confirmPw').value;

    if (!current || !newPw || !confirm) { showToast('All password fields are required.', 'error'); return; }
    if (newPw.length < 8)               { showToast('New password must be at least 8 characters.', 'error'); return; }
    if (newPw !== confirm)              { showToast('New passwords do not match.', 'error'); return; }

    fetch('php/change_password.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ current_password: current, new_password: newPw })
    })
    .then(r => r.json())
    .then(d => {
        if (d.success) {
            showToast('Password changed successfully!', 'success');
            document.getElementById('currentPw').value = '';
            document.getElementById('newPw').value     = '';
            document.getElementById('confirmPw').value = '';
        } else {
            showToast(d.message || 'Failed to change password.', 'error');
        }
    })
    .catch(() => showToast('Connection error.', 'error'));
}

// ============================================
// LOAD SETTINGS ON PAGE LOAD
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    fetch('php/get_settings.php')
        .then(r => r.json())
        .then(data => {
            if (!data.success) return;

            // General
            if (data.hub_name)    setVal('hubName',    data.hub_name);
            if (data.hub_contact) setVal('hubContact', data.hub_contact);
            if (data.hub_email)   setVal('hubEmail',   data.hub_email);
            if (data.hub_address) setVal('hubAddress', data.hub_address);

            // Order settings
            if (data.delivery_fee !== undefined)     setVal('deliveryFee',      data.delivery_fee);
            if (data.delivery_time)                  setVal('deliveryTime',     data.delivery_time);
            if (data.refresh_interval !== undefined) setVal('refreshInterval',  data.refresh_interval);

            // Live preview badges
            const previewFee  = document.getElementById('previewDeliveryFee');
            const previewTime = document.getElementById('previewDeliveryTime');
            if (previewFee)  previewFee.textContent  = `₱${parseFloat(data.delivery_fee || 50).toFixed(2)}`;
            if (previewTime) previewTime.textContent  = data.delivery_time || '30-45 minutes';

            // Hours
            const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
            const rows = document.querySelectorAll('.hours-row');
            rows.forEach((row, i) => {
                const key   = 'hours_' + days[i];
                const input = row.querySelector('input');
                if (input && data[key]) input.value = data[key];
            });
        })
        .catch(() => {}); // silent fail — defaults already set in HTML
});

function setVal(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value;
}