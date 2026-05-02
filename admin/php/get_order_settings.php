<?php
// ============================================
// get_order_settings.php — PUBLIC
// Called by customer checkout page to get
// live delivery fee and delivery time
// Location: lunawebsite/get_order_settings.php
// ============================================

require_once 'auth_check.php';
require_once '../../db_connect.php';
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $stmt = $pdo->query("
        SELECT setting_key, setting_value
        FROM system_settings
        WHERE setting_key IN ('delivery_fee', 'delivery_time', 'refresh_interval')
    ");
    $rows     = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $settings = [];
    foreach ($rows as $row) {
        $settings[$row['setting_key']] = $row['setting_value'];
    }

    // Fallback defaults if not in DB yet
    echo json_encode([
        'success'          => true,
        'delivery_fee'     => floatval($settings['delivery_fee']     ?? 50),
        'delivery_time'    => $settings['delivery_time']             ?? '30-45 minutes',
        'refresh_interval' => intval($settings['refresh_interval']   ?? 30),
    ]);

} catch (Exception $e) {
    // Return safe defaults on error
    echo json_encode([
        'success'          => true,
        'delivery_fee'     => 50,
        'delivery_time'    => '30-45 minutes',
        'refresh_interval' => 30,
    ]);
}
?>