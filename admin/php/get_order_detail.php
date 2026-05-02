<?php
require_once 'auth_check.php';
require_once '../../db_connect.php';

header('Content-Type: application/json');

$order_number = trim($_GET['order_number'] ?? '');

if (empty($order_number)) {
    echo json_encode(['success' => false, 'message' => 'Order number required.']);
    exit;
}

try {

    // Get order
    $stmt = $pdo->prepare("
        SELECT * FROM orders WHERE order_number = ?
    ");
    $stmt->execute([$order_number]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        echo json_encode(['success' => false, 'message' => 'Order not found.']);
        exit;
    }

    // Get items (cleaner version with alias safety)
    $itemStmt = $pdo->prepare("
        SELECT * 
        FROM order_items 
        WHERE order_id = ?
    ");
    $itemStmt->execute([$order['order_id']]);
    $items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

    $order['items'] = $items;

    echo json_encode([
        'success' => true,
        'order' => $order
    ]);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>