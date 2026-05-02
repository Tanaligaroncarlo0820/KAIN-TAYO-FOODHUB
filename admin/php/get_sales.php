<?php
// ============================================
// get_sales.php
// ============================================
require_once 'auth_check.php';
require_once '../../db_connect.php';
header('Content-Type: application/json');

$date = $_GET['date'] ?? date('Y-m-d');

try {
    // Sales today
    $todayStmt = $pdo->prepare("
        SELECT 
            COALESCE(SUM(total), 0) as sales_today,
            COUNT(*) as completed_today
        FROM orders
        WHERE DATE(created_at) = ? AND status = 'delivered'
    ");
    $todayStmt->execute([$date]);
    $todayData = $todayStmt->fetch(PDO::FETCH_ASSOC);

    // Sales this week
    $weekStmt = $pdo->query("
        SELECT COALESCE(SUM(total), 0) as sales_week
        FROM orders
        WHERE YEARWEEK(created_at, 1) = YEARWEEK(NOW(), 1) AND status = 'delivered'
    ");
    $weekData = $weekStmt->fetch(PDO::FETCH_ASSOC);

    // Sales this month
    $monthStmt = $pdo->query("
        SELECT COALESCE(SUM(total), 0) as sales_month
        FROM orders
        WHERE MONTH(created_at) = MONTH(NOW()) 
          AND YEAR(created_at) = YEAR(NOW()) 
          AND status = 'delivered'
    ");
    $monthData = $monthStmt->fetch(PDO::FETCH_ASSOC);

    // Daily summary (last 7 days)
    $dailyStmt = $pdo->query("
        SELECT 
            DATE(created_at) as date,
            COUNT(*) as total_orders,
            SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as completed,
            COALESCE(SUM(CASE WHEN status = 'delivered' THEN total ELSE 0 END), 0) as revenue
        FROM orders
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        GROUP BY DATE(created_at)
        ORDER BY date DESC
    ");
    $dailySummary = $dailyStmt->fetchAll(PDO::FETCH_ASSOC);

    // All transactions
    $transStmt = $pdo->query("
        SELECT order_number, full_name, payment_method, subtotal, delivery_fee, total, status, created_at
        FROM orders
        ORDER BY created_at DESC
        LIMIT 100
    ");
    $transactions = $transStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success'         => true,
        'sales_today'     => $todayData['sales_today'],
        'completed_today' => $todayData['completed_today'],
        'sales_week'      => $weekData['sales_week'],
        'sales_month'     => $monthData['sales_month'],
        'daily_summary'   => $dailySummary,
        'transactions'    => $transactions,
    ]);

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>