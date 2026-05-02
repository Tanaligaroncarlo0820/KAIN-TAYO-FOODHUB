<?php
// ============================================
// save_menu_item.php — FULLY FIXED
// Location: lunawebsite/admin/php/save_menu_item.php
// ============================================

if (session_status() === PHP_SESSION_NONE) session_start();
header('Content-Type: application/json');

// AUTH CHECK
if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized. Please login.']);
    exit;
}

// SMART DB PATH FINDER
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

// READ JSON BODY
$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Invalid request data received.']);
    exit;
}

// SANITIZE
$id          = intval($data['id']          ?? 0);
$name        = trim($data['name']          ?? '');
$category    = trim($data['category']      ?? '');
$description = trim($data['description']  ?? '');
$price       = floatval($data['price']     ?? 0);
$image       = trim($data['image']         ?? '');
$available   = intval($data['available']   ?? 1);
$status      = trim($data['status']        ?? 'available');

// VALIDATE
$errors = [];
if (empty($name))        $errors[] = 'Food name is required.';
if (empty($category))    $errors[] = 'Category is required.';
if (empty($description)) $errors[] = 'Description is required.';
if ($price <= 0)         $errors[] = 'Price must be greater than 0.';

$allowed_cat    = ['meals', 'extras', 'drinks'];
$allowed_status = ['available', 'soldout'];

if (!empty($category) && !in_array($category, $allowed_cat)) {
    $errors[] = 'Invalid category.';
}
if (!in_array($status, $allowed_status)) {
    $status = 'available';
}
if (!empty($errors)) {
    echo json_encode(['success' => false, 'message' => implode(' ', $errors)]);
    exit;
}

// ENSURE status COLUMN EXISTS
try {
    $col = $pdo->query("SHOW COLUMNS FROM menu_items LIKE 'status'");
    if ($col->rowCount() === 0) {
        $pdo->exec("ALTER TABLE menu_items ADD COLUMN status ENUM('available','soldout') DEFAULT 'available'");
    }
} catch (Exception $e) {
    // ignore, column may already exist
}

// SAVE
try {
    if ($id > 0) {
        // UPDATE
        $stmt = $pdo->prepare("
            UPDATE menu_items
            SET name=?, category=?, description=?, price=?, image=?, available=?, status=?
            WHERE id=?
        ");
        $stmt->execute([$name, $category, $description, $price, $image, $available, $status, $id]);

        // rowCount 0 = no actual change, still success
        echo json_encode(['success' => true, 'message' => "'{$name}' updated successfully."]);

    } else {
        // INSERT
        $stmt = $pdo->prepare("
            INSERT INTO menu_items (name, category, description, price, image, available, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
        ");
        $stmt->execute([$name, $category, $description, $price, $image, $available, $status]);
        $newId = $pdo->lastInsertId();

        echo json_encode([
            'success' => true,
            'message' => "'{$name}' added to menu!",
            'id'      => $newId
        ]);
    }

} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'DB Error: ' . $e->getMessage()]);
}
?>