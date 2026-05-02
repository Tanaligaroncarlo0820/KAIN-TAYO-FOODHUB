<?php
require_once 'auth_check.php';
require_once '../../db_connect.php';

header('Content-Type: application/json');

try {

    // ============================
    // STAFF / USERS TABLE (ADMIN USERS)
    // ============================
    $staffStmt = $pdo->query("
        SELECT id, full_name, username, role, created_at 
        FROM admin_users 
        ORDER BY created_at DESC
    ");
    $staff = $staffStmt->fetchAll(PDO::FETCH_ASSOC);

    // ============================
    // CUSTOMERS TABLE (FIXED ALIAS)
    // ============================
    $custStmt = $pdo->query("
        SELECT 
            u.user_id, 
            u.full_name, 
            u.email, 
            u.phone, 
            u.created_at,
            COUNT(o.order_id) AS total_orders
        FROM users u
        LEFT JOIN orders o ON u.user_id = o.user_id
        GROUP BY u.user_id, u.full_name, u.email, u.phone, u.created_at
        ORDER BY u.created_at DESC
    ");

    $customers = $custStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'staff' => $staff,
        'customers' => $customers
    ]);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>