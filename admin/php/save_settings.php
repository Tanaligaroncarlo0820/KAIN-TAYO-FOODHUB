<?php
// ============================================
// save_settings.php — FIXED
// Location: lunawebsite/admin/php/save_settings.php
// ============================================

require_once 'auth_check.php';
require_once '../../db_connect.php';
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

$data = json_decode(file_get_contents('php://input'), true);
$type = $data['type'] ?? '';

function upsertSetting($pdo, $key, $value) {
    $stmt = $pdo->prepare("
        INSERT INTO system_settings (setting_key, setting_value)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)
    ");
    $stmt->execute([$key, $value]);
}

try {
    if ($type === 'general') {
        upsertSetting($pdo, 'hub_name',    trim($data['hub_name']    ?? ''));
        upsertSetting($pdo, 'hub_contact', trim($data['hub_contact'] ?? ''));
        upsertSetting($pdo, 'hub_email',   trim($data['hub_email']   ?? ''));
        upsertSetting($pdo, 'hub_address', trim($data['hub_address'] ?? ''));
        echo json_encode(['success' => true, 'message' => 'General settings saved.']);

    } elseif ($type === 'hours') {
        foreach ($data['hours'] as $day => $time) {
            upsertSetting($pdo, 'hours_' . strtolower($day), trim($time));
        }
        echo json_encode(['success' => true, 'message' => 'Operating hours saved.']);

    } elseif ($type === 'order') {
        $delivery_fee     = floatval($data['delivery_fee']   ?? 50);
        $delivery_time    = trim($data['delivery_time']      ?? '30-45 minutes');
        $refresh_interval = intval($data['refresh_interval'] ?? 30);

        if ($delivery_fee < 0)    { echo json_encode(['success' => false, 'message' => 'Delivery fee cannot be negative.']); exit; }
        if ($refresh_interval < 10) { echo json_encode(['success' => false, 'message' => 'Refresh interval must be at least 10 seconds.']); exit; }
        if (empty($delivery_time))  { echo json_encode(['success' => false, 'message' => 'Delivery time is required.']); exit; }

        upsertSetting($pdo, 'delivery_fee',     $delivery_fee);
        upsertSetting($pdo, 'delivery_time',    $delivery_time);
        upsertSetting($pdo, 'refresh_interval', $refresh_interval);

        echo json_encode([
            'success'       => true,
            'message'       => 'Order settings saved successfully.',
            'delivery_fee'  => $delivery_fee,
            'delivery_time' => $delivery_time,
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Unknown settings type.']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'DB Error: ' . $e->getMessage()]);
}
?>