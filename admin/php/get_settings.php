<?php
// ============================================
// get_settings.php — FIXED
// Location: lunawebsite/admin/php/get_settings.php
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
    if (file_exists($path)) { require_once $path; $db_loaded = true; break; }
}
if (!$db_loaded) {
    echo json_encode(['success' => false, 'message' => 'db_connect.php not found.']);
    exit;
}

try {
    $stmt     = $pdo->query("SELECT setting_key, setting_value FROM system_settings");
    $rows     = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $settings = [];
    foreach ($rows as $row) {
        $settings[$row['setting_key']] = $row['setting_value'];
    }
    echo json_encode(['success' => true] + $settings);
} catch (Exception $e) {
    // Return defaults if table missing
    echo json_encode([
        'success'          => true,
        'hub_name'         => 'Kain Tayo Food Hub',
        'hub_contact'      => '+63 912 345 6789',
        'hub_email'        => 'hello@kaintayo.com',
        'hub_address'      => '123 Food Street, Quezon City',
        'delivery_fee'     => '50',
        'delivery_time'    => '30-45 minutes',
        'refresh_interval' => '30',
    ]);
}
?>