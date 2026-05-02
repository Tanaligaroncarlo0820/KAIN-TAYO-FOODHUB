<?php
// ============================================
// upload_menu_image.php
// Location: lunawebsite/admin/php/upload_menu_image.php
// ============================================

if (session_status() === PHP_SESSION_NONE) session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized.']);
    exit;
}

if (!isset($_FILES['image'])) {
    echo json_encode(['success' => false, 'message' => 'No file uploaded.']);
    exit;
}

$file    = $_FILES['image'];
$allowed = ['jpg', 'jpeg', 'png', 'jfif', 'webp', 'gif'];
$ext     = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

if (!in_array($ext, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'Invalid file type. Use JPG, PNG, JFIF, or WEBP.']);
    exit;
}

if ($file['size'] > 5 * 1024 * 1024) {
    echo json_encode(['success' => false, 'message' => 'File too large. Maximum 5MB.']);
    exit;
}

if ($file['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['success' => false, 'message' => 'Upload error code: ' . $file['error']]);
    exit;
}

// Upload dir = lunawebsite/PICTURES/
$uploadDir = __DIR__ . '/../../PICTURES/';

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Sanitize filename — remove spaces and special chars
$filename = preg_replace('/[^a-zA-Z0-9._-]/', '_', basename($file['name']));
$destPath = $uploadDir . $filename;

if (move_uploaded_file($file['tmp_name'], $destPath)) {
    echo json_encode([
        'success'  => true,
        'filename' => $filename,
        'path'     => 'PICTURES/' . $filename
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Failed to move file. Check folder permissions on PICTURES/.'
    ]);
}
?>