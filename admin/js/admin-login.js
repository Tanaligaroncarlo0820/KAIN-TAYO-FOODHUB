// ============================================
// ADMIN LOGIN — JAVASCRIPT
// ============================================

function togglePassword() {
    const pw   = document.getElementById('password');
    const icon = document.getElementById('eyeIcon');
    if (pw.type === 'password') {
        pw.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        pw.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

// Show errors from sessionStorage (set by PHP redirect)
window.addEventListener('DOMContentLoaded', () => {
    const errors = JSON.parse(sessionStorage.getItem('admin_login_errors') || '[]');
    if (errors.length > 0) {
        const box = document.getElementById('errorBox');
        box.style.display = 'block';
        box.innerHTML = errors.map(e => `✕ ${e}`).join('<br>');
        sessionStorage.removeItem('admin_login_errors');
    }

    // Client-side validation
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const errors   = [];

        if (!username) errors.push('Username is required.');
        if (!password) errors.push('Password is required.');
        if (password.length > 0 && password.length < 4) errors.push('Password must be at least 4 characters.');

        if (errors.length > 0) {
            e.preventDefault();
            const box = document.getElementById('errorBox');
            box.style.display = 'block';
            box.innerHTML = errors.map(err => `✕ ${err}`).join('<br>');
        }
    });
});