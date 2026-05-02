<?php
// ============================================
// admin-login.php
// ============================================
session_start();
require '../../db_connect.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['admin_login'])) {
    $username = trim($_POST['username']);
    $password = $_POST['password'];
    $errors   = [];

    if (empty($username)) $errors[] = 'Username is required.';
    if (empty($password)) $errors[] = 'Password is required.';

    if (empty($errors)) {
        $stmt = $pdo->prepare("SELECT * FROM admin_users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            $errors[] = 'No account found with that username.';
        } elseif (!password_verify($password, $user['password'])) {
            $errors[] = 'Incorrect password.';
        }
    }

    if (empty($errors)) {
        $_SESSION['admin_id']   = $user['id'];
        $_SESSION['admin_name'] = $user['full_name'];
        $_SESSION['admin_role'] = $user['role'];
        header('Location: ../dashboard.html');
        exit;
    }

    echo "<script>
        sessionStorage.setItem('admin_login_errors', JSON.stringify(" . json_encode($errors) . "));
        window.location.href = '../admin-login.html';
    </script>";
    exit;
}
?>