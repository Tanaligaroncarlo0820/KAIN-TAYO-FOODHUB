<?php
// ============================================
// get_menu_public.php
// Called by customer menu page to get live menu
// Location: lunawebsite/get_menu_public.php
// ============================================
require_once 'db_connect.php';
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

try {
    $stmt  = $pdo->query("
        SELECT id, name, category, description, price, image, available, status
        FROM menu_items 
        ORDER BY category, name
    ");
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Convert types
    foreach ($items as &$item) {
        $item['id']        = (int)$item['id'];
        $item['price']     = (float)$item['price'];
        $item['available'] = (int)$item['available'];
    }

    echo json_encode(['success' => true, 'items' => $items]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>