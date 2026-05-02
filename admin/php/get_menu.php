<?php
// ============================================
// get_menu.php
// ============================================
require_once 'auth_check.php';
require_once '../../db_connect.php';
header('Content-Type: application/json');

try {
    $stmt  = $pdo->query("SELECT * FROM menu_items ORDER BY category, name");
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'items' => $items]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>