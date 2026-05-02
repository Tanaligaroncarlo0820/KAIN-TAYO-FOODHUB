<?php
session_start();
require_once 'db_connect.php';

header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);

// SANITIZE
$full_name = trim($data['fullName'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$address = trim($data['address'] ?? '');
$notes = trim($data['notes'] ?? '');
$payment_method = $data['paymentMethod'] ?? 'cod';
$cart = $data['cart'] ?? [];

// VALIDATION
$errors = [];

if (empty($full_name)) $errors[] = 'Full name required.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Invalid email.';
if (!preg_match('/^09\d{9}$/', $phone)) $errors[] = 'Invalid phone.';
if (empty($address)) $errors[] = 'Address required.';
if (empty($cart)) $errors[] = 'Cart is empty.';

if ($errors) {
    echo json_encode(['success' => false, 'message' => implode(' ', $errors)]);
    exit;
}

// GET DELIVERY FEE FROM DB
try {
    $stmt = $pdo->query("SELECT setting_value FROM system_settings WHERE setting_key='delivery_fee'");
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    $delivery_fee = $row ? floatval($row['setting_value']) : 50;
} catch (Exception $e) {
    $delivery_fee = 50;
}

// RECALCULATE SUBTOTAL
$subtotal = 0;
foreach ($cart as $item) {
    $subtotal += floatval($item['price']) * intval($item['quantity']);
}

$total = $subtotal + $delivery_fee;

// ORDER NUMBER
$order_number = 'KT' . time() . rand(100,999);

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("
        INSERT INTO orders
        (order_number, full_name, email, phone, address, notes,
         payment_method, subtotal, delivery_fee, total, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'placed', NOW())
    ");

    $stmt->execute([
        $order_number, $full_name, $email, $phone,
        $address, $notes, $payment_method,
        $subtotal, $delivery_fee, $total
    ]);

    $order_id = $pdo->lastInsertId();

    $itemStmt = $pdo->prepare("
        INSERT INTO order_items (order_id, name, price, quantity, subtotal)
        VALUES (?, ?, ?, ?, ?)
    ");

    foreach ($cart as $item) {
        $itemSubtotal = $item['price'] * $item['quantity'];

        $itemStmt->execute([
            $order_id,
            $item['name'],
            $item['price'],
            $item['quantity'],
            $itemSubtotal
        ]);
    }

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'orderNumber' => $order_number
    ]);

} catch (Exception $e) {
    $pdo->rollBack();
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>