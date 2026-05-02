<?php
// ============================================
// toggle_menu_status.php
// Location: lunawebsite/admin/php/toggle_menu_status.php
// ============================================

if (session_status() === PHP_SESSION_NONE) session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized.']);
    exit;
}

$possible_paths = [
    __DIR__ . '/../../db_connect.php',
    __DIR__ . '/../db_connect.php',
    __DIR__ . '/db_connect.php',
];
$db_loaded = false;
foreach ($possible_paths as $path) {
    if (file_exists($path)) {
        require_once $path;
        $db_loaded = true;
        break;
    }
}
if (!$db_loaded) {
    echo json_encode(['success' => false, 'message' => 'db_connect.php not found.']);
    exit;
}

$data   = json_decode(file_get_contents('php://input'), true);
$id     = intval($data['id']     ?? 0);
$status = trim($data['status']   ?? '');

$allowed = ['available', 'soldout'];

if ($id <= 0 || !in_array($status, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'Invalid data.']);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE menu_items SET status = ? WHERE id = ?");
    $stmt->execute([$status, $id]);
    echo json_encode(['success' => true, 'message' => 'Status updated.']);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>