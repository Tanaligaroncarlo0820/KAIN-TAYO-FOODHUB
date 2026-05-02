<?php
// ============================================
// get_pending_count.php
// ============================================
require_once 'auth_check.php';
require_once '../../db_connect.php';
header('Content-Type: application/json');

try {
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM orders WHERE status = 'placed'");
    $row  = $stmt->fetch(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'count' => (int)$row['count']]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'count' => 0]);
}
?>