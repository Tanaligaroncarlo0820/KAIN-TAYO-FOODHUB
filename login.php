<?php
session_start();
require 'db_connect.php';

$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['login'])) {

    $email    = trim($_POST['login_username']);
    $password = $_POST['login_password'];

    // VALIDATION
    if (empty($email)) {
        $errors[] = "Email address is required.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = "Please enter a valid email address.";
    }

    if (empty($password)) {
        $errors[] = "Password is required.";
    } elseif (strlen($password) < 8) {
        $errors[] = "Password must be at least 8 characters.";
    }

    if (empty($errors)) {

        $user      = null;
        $user_role = null;

        // ============================
        // ADMIN CHECK
        // ============================
        $adminStmt = $pdo->prepare("SELECT * FROM admin_users WHERE email = ?");
        $adminStmt->execute([$email]);
        $adminUser = $adminStmt->fetch(PDO::FETCH_ASSOC);

        if ($adminUser) {

            $dbPassword = $adminUser['password'];

            // HASHED OR PLAIN TEXT SUPPORT
            if (password_verify($password, $dbPassword) || $password === $dbPassword) {
                $user      = $adminUser;
                $user_role = $adminUser['role'];
            }
        }

        // ============================
        // CUSTOMER CHECK
        // ============================
        if (!$user) {

            $custStmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
            $custStmt->execute([$email]);
            $custUser = $custStmt->fetch(PDO::FETCH_ASSOC);

            if ($custUser) {

                $dbPassword = $custUser['password'];

                // HASHED OR PLAIN TEXT SUPPORT
                if (password_verify($password, $dbPassword) || $password === $dbPassword) {
                    $user      = $custUser;
                    $user_role = 'customer';
                }
            }
        }

        // ============================
        // ERROR HANDLING
        // ============================
        if (!$user) {

            $checkAdmin = $pdo->prepare("SELECT id FROM admin_users WHERE email = ?");
            $checkAdmin->execute([$email]);

            $checkCust = $pdo->prepare("SELECT user_id FROM users WHERE email = ?");
            $checkCust->execute([$email]);

            if ($checkAdmin->rowCount() === 0 && $checkCust->rowCount() === 0) {
                $errors[] = "No account found with that email address.";
            } else {
                $errors[] = "Incorrect password. Please try again.";
            }
        }
    }

    // ============================
    // LOGIN SUCCESS
    // ============================
    if (empty($errors)) {

        if ($user_role === 'admin' || $user_role === 'staff') {

            $_SESSION['admin_id']    = $user['id'];
            $_SESSION['admin_name']  = $user['full_name'];
            $_SESSION['admin_role']  = $user_role;
            $_SESSION['admin_email'] = $user['email'];

            header("Location: admin/dashboard.html");
            exit;

        } else {

            $_SESSION['user_id']   = $user['user_id'];
            $_SESSION['full_name'] = $user['full_name'];
            $_SESSION['email']     = $user['email'];
            $_SESSION['user_role'] = 'customer';

            header("Location: homepage.html");
            exit;
        }
    }

    // ============================
    // ERROR RETURN
    // ============================
    echo "<script>
        sessionStorage.setItem('login_errors', JSON.stringify(" . json_encode($errors) . "));
        sessionStorage.setItem('login_old_email', " . json_encode($email) . ");
        window.location.href = 'loginform.html';
    </script>";
    exit;
}
?>