<?php
// ============================================
// get_session.php
// ============================================
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false]);
    exit;
}

echo json_encode([
    'success' => true,
    'id'      => $_SESSION['admin_id'],
    'name'    => $_SESSION['admin_name'],
    'role'    => $_SESSION['admin_role'],
]);
?>