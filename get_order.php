<?php
require 'db_connect.php';

header('Content-Type: application/json');

$order_number = trim($_GET['order_number'] ?? '');

if (empty($order_number)) {
    echo json_encode(['success' => false, 'message' => 'Please enter an order number.']);
    exit;
}

// GET ORDER
$stmt = $pdo->prepare("SELECT * FROM orders WHERE order_number = ?");
$stmt->execute([$order_number]);
$order = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$order) {
    echo json_encode(['success' => false, 'message' => 'Order not found. Please check the number.']);
    exit;
}

// GET ORDER ITEMS
$itemStmt = $pdo->prepare("SELECT * FROM order_items WHERE order_id = ?");
$itemStmt->execute([$order['order_id']]);
$items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    'success' => true,
    'order'   => [
        'orderNumber'   => $order['order_number'],
        'fullName'      => $order['full_name'],
        'email'         => $order['email'],
        'phone'         => $order['phone'],
        'address'       => $order['address'],
        'notes'         => $order['notes'],
        'paymentMethod' => $order['payment_method'],
        'subtotal'      => $order['subtotal'],
        'deliveryFee'   => $order['delivery_fee'],
        'total'         => $order['total'],
        'status'        => $order['status'],
        'createdAt'     => $order['created_at'],
        'items'         => $items
    ]
]);
?>