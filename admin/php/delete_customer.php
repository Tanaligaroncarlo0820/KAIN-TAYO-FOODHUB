<?php
require_once 'auth_check.php';
require_once '../../db_connect.php';

header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);
$id = intval($data['id'] ?? 0);

$stmt = $pdo->prepare("DELETE FROM users WHERE user_id=?");
$stmt->execute([$id]);

echo json_encode(['success'=>true]);