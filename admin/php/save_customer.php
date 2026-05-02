<?php
require_once 'auth_check.php';
require_once '../../db_connect.php';

header('Content-Type: application/json');

// Get JSON input
$data = json_decode(file_get_contents('php://input'), true);

$user_id = intval($data['user_id'] ?? 0);
$name    = trim($data['full_name'] ?? '');
$email   = trim($data['email'] ?? '');
$phone   = trim($data['phone'] ?? '');

// ============================
// VALIDATION
// ============================
$errors = [];

if ($user_id <= 0) {
    $errors[] = 'Invalid user ID.';
}
if (empty($name)) {
    $errors[] = 'Full name is required.';
}
if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Valid email is required.';
}
if (empty($phone)) {
    $errors[] = 'Phone number is required.';
}

if (!empty($errors)) {
    echo json_encode([
        'success' => false,
        'message' => implode(' ', $errors)
    ]);
    exit;
}

try {
    // Check if email already exists (exclude current user)
    $check = $pdo->prepare("SELECT user_id FROM users WHERE email = ? AND user_id != ?");
    $check->execute([$email, $user_id]);

    if ($check->rowCount() > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Email already in use.'
        ]);
        exit;
    }

    // UPDATE CUSTOMER
    $stmt = $pdo->prepare("
        UPDATE users 
        SET full_name = ?, email = ?, phone = ?
        WHERE user_id = ?
    ");
    $stmt->execute([$name, $email, $phone, $user_id]);

    echo json_encode([
        'success' => true,
        'message' => 'Customer updated successfully.'
    ]);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>