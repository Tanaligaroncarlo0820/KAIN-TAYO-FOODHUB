<?php
// ============================================
// get_dashboard.php
// ============================================
require_once 'auth_check.php';
require_once '../../db_connect.php';
header('Content-Type: application/json');

try {
    $today = date('Y-m-d');

    // Today's order counts
    $stmt = $pdo->prepare("
        SELECT 
            COUNT(*) as total_today,
            SUM(CASE WHEN status = 'placed'    THEN 1 ELSE 0 END) as placed,
            SUM(CASE WHEN status = 'preparing' THEN 1 ELSE 0 END) as preparing,
            SUM(CASE WHEN status = 'cooking'   THEN 1 ELSE 0 END) as cooking,
            SUM(CASE WHEN status = 'ready'     THEN 1 ELSE 0 END) as ready,
            SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered,
            SUM(CASE WHEN status = 'delivered' THEN total ELSE 0 END) as sales_today
        FROM orders
        WHERE DATE(created_at) = ?
    ");
    $stmt->execute([$today]);
    $counts = $stmt->fetch(PDO::FETCH_ASSOC);

    // Pending = placed
    $counts['pending'] = $counts['placed'];

    // Recent orders (last 10)
    $recentStmt = $pdo->prepare("
        SELECT o.*, 
               COUNT(oi.item_id) as item_count
        FROM orders o
        LEFT JOIN order_items oi ON o.order_id = oi.order_id
        GROUP BY o.order_id
        ORDER BY o.created_at DESC
        LIMIT 10
    ");
    $recentStmt->execute();
    $counts['recent_orders'] = $recentStmt->fetchAll(PDO::FETCH_ASSOC);

    // Top selling items (all time)
    $topStmt = $pdo->query("
        SELECT oi.name,
               SUM(oi.quantity) as total_qty,
               SUM(oi.subtotal) as revenue
        FROM order_items oi
        INNER JOIN orders o ON oi.order_id = o.order_id
        WHERE o.status = 'delivered'
        GROUP BY oi.name
        ORDER BY total_qty DESC
        LIMIT 5
    ");
    $counts['top_items'] = $topStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true] + $counts);

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>