<?php
// ============================================
// update_order_status.php
// ============================================
require_once 'auth_check.php';
require_once '../../db_connect.php';
header('Content-Type: application/json');

$data  = json_decode(file_get_contents('php://input'), true);
$order = trim($data['order_number'] ?? '');
$status = trim($data['status'] ?? '');

$allowed = ['placed', 'preparing', 'cooking', 'ready', 'delivered'];

if (empty($order) || !in_array($status, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'Invalid data.']);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE orders SET status = ?, updated_at = NOW() WHERE order_number = ?");
    $stmt->execute([$status, $order]);

    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => true, 'message' => 'Status updated.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Order not found.']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>