<?php
// ============================================
// save_user.php
// ============================================
require_once 'auth_check.php';
require_once '../../db_connect.php';
header('Content-Type: application/json');

$data     = json_decode(file_get_contents('php://input'), true);
$id       = intval($data['id'] ?? 0);
$name     = trim($data['full_name'] ?? '');
$username = trim($data['username'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';
$role     = trim($data['role'] ?? 'staff');

// Validate
$errors = [];
if (empty($name))     $errors[] = 'Full name is required.';
if (empty($username)) $errors[] = 'Username is required.';
if ($id === 0 && empty($password)) $errors[] = 'Password is required for new accounts.';
if (!empty($password) && strlen($password) < 6) $errors[] = 'Password must be at least 6 characters.';

if (!empty($errors)) {
    echo json_encode(['success' => false, 'message' => implode(' ', $errors)]);
    exit;
}

try {
    if ($id > 0) {
        // Check username uniqueness (excluding self)
        $check = $pdo->prepare("SELECT id FROM admin_users WHERE username = ? AND id != ?");
        $check->execute([$username, $id]);
        if ($check->rowCount() > 0) {
            echo json_encode(['success' => false, 'message' => 'Username already taken.']);
            exit;
        }

        if (!empty($password)) {
            $hashed = password_hash($password, PASSWORD_DEFAULT);
            $stmt   = $pdo->prepare("UPDATE admin_users SET full_name=?, username=?,email=?, password=?, role=? WHERE id=?");
            $stmt->execute([$name, $username,$email, $hashed, $role, $id]);
        } else {
            $stmt = $pdo->prepare("UPDATE admin_users SET full_name=?, username=?,email=?, role=? WHERE id=?");
            $stmt->execute([$name, $username,$email, $role, $id]);
        }
        echo json_encode(['success' => true, 'message' => 'Staff updated.']);
    } else {
        // Check username uniqueness
        $check = $pdo->prepare("SELECT id FROM admin_users WHERE username = ?");
        $check->execute([$username]);
        if ($check->rowCount() > 0) {
            echo json_encode(['success' => false, 'message' => 'Username already taken.']);
            exit;
        }

        $hashed = password_hash($password, PASSWORD_DEFAULT);
        $stmt   = $pdo->prepare("INSERT INTO admin_users (full_name, email, username, password, created_at) VALUES (?, ?, ?, ?, NOW())");
        $stmt->execute([$name, $username, $hashed, $role]);
        echo json_encode(['success' => true, 'message' => 'Admin added.']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>