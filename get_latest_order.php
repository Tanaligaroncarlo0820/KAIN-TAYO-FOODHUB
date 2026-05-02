<?php
session_start();
require 'db_connect.php';

header('Content-Type: application/json');

$user_id = $_SESSION['user_id'] ?? null;

if (!$user_id) {
    echo json_encode([
        'success' => false,
        'message' => 'User not logged in.'
    ]);
    exit;
}

// Get latest order of this user
$stmt = $pdo->prepare("
    SELECT * FROM orders 
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 1
");
$stmt->execute([$user_id]);
$order = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$order) {
    echo json_encode([
        'success' => false,
        'message' => 'No orders found.'
    ]);
    exit;
}

// Get order items
$itemStmt = $pdo->prepare("SELECT * FROM order_items WHERE order_id = ?");
$itemStmt->execute([$order['order_id']]);
$items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    'success' => true,
    'order' => [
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