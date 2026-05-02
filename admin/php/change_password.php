<?php
// ============================================
// change_password.php
// ============================================
require_once 'auth_check.php';
require_once '../../db_connect.php';
header('Content-Type: application/json');

$data        = json_decode(file_get_contents('php://input'), true);
$current     = $data['current_password'] ?? '';
$new_pw      = $data['new_password']     ?? '';
$admin_id    = $_SESSION['admin_id'];

if (empty($current) || empty($new_pw)) {
    echo json_encode(['success' => false, 'message' => 'All fields are required.']);
    exit;
}

if (strlen($new_pw) < 8) {
    echo json_encode(['success' => false, 'message' => 'New password must be at least 8 characters.']);
    exit;
}

try {
    // Get current hashed password
    $stmt = $pdo->prepare("SELECT password FROM admin_users WHERE id = ?");
    $stmt->execute([$admin_id]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !password_verify($current, $user['password'])) {
        echo json_encode(['success' => false, 'message' => 'Current password is incorrect.']);
        exit;
    }

    $hashed = password_hash($new_pw, PASSWORD_DEFAULT);
    $update = $pdo->prepare("UPDATE admin_users SET password = ? WHERE id = ?");
    $update->execute([$hashed, $admin_id]);

    echo json_encode(['success' => true, 'message' => 'Password changed successfully.']);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>