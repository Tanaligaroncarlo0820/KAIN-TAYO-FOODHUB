<?php
session_start();
require 'db_connect.php'; // Ensure this file exists and connects to your DB

$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['signup'])) {

    // ============================================
    // SANITIZE INPUTS
    // ============================================
    $full_name = trim($_POST['signup_fullname']);
    $email     = trim($_POST['signup_email']);
    $phone     = trim($_POST['signup_contact']);
    $password  = $_POST['signup_password'];
    $confirm   = $_POST['signup_confirm'];
    $terms     = isset($_POST['signup_terms']);

    // ============================================
    // VALIDATE FULL NAME
    // ============================================
    if (empty($full_name)) {
        $errors[] = "Full name is required.";
    } elseif (strlen($full_name) < 3) {
        $errors[] = "Full name must be at least 3 characters.";
    } elseif (strlen($full_name) > 100) {
        $errors[] = "Full name must not exceed 100 characters.";
    } elseif (!preg_match("/^[a-zA-Z\s]+$/", $full_name)) {
        $errors[] = "Full name must contain letters only.";
    }

    // ============================================
    // VALIDATE EMAIL
    // ============================================
    if (empty($email)) {
        $errors[] = "Email address is required.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = "Please enter a valid email address.";
    } elseif (strlen($email) > 100) {
        $errors[] = "Email must not exceed 100 characters.";
    } else {
        $check = $pdo->prepare("SELECT user_id FROM users WHERE email = ?");
        $check->execute([$email]);
        if ($check->rowCount() > 0) {
            $errors[] = "This email is already registered. Please login instead.";
        }
    }

    // ============================================
    // VALIDATE PHONE
    // ============================================
    if (empty($phone)) {
        $errors[] = "Phone number is required.";
    } elseif (!preg_match("/^(\+63|0)[0-9]{10}$/", $phone)) {
        $errors[] = "Please enter a valid PH number (e.g. 09123456789).";
    }

    // ============================================
    // VALIDATE PASSWORD
    // ============================================
    if (empty($password)) {
        $errors[] = "Password is required.";
    } elseif (strlen($password) < 8) {
        $errors[] = "Password must be at least 8 characters.";
    } elseif (!preg_match("/[A-Z]/", $password)) {
        $errors[] = "Password must have at least one uppercase letter.";
    } elseif (!preg_match("/[a-z]/", $password)) {
        $errors[] = "Password must have at least one lowercase letter.";
    } elseif (!preg_match("/[0-9]/", $password)) {
        $errors[] = "Password must have at least one number.";
    } elseif (!preg_match("/[\W_]/", $password)) {
        $errors[] = "Password must have at least one special character (e.g. @, #, !).";
    }

    // ============================================
    // VALIDATE CONFIRM PASSWORD
    // ============================================
    if (empty($confirm)) {
        $errors[] = "Please confirm your password.";
    } elseif ($password !== $confirm) {
        $errors[] = "Passwords do not match.";
    }

    // ============================================
    // VALIDATE TERMS
    // ============================================
    if (!$terms) {
        $errors[] = "You must agree to the Terms and Conditions.";
    }

    // ============================================
    // IF NO ERRORS — INSERT TO DATABASE
    // ============================================
    if (empty($errors)) {
        $hashed_password = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $pdo->prepare("
            INSERT INTO users (full_name, email, phone, password, created_at, updated_at)
            VALUES (?, ?, ?, ?, NOW(), NOW())
        ");
        $stmt->execute([$full_name, $email, $phone, $hashed_password]);

        // Redirect to login page after successful registration
        header("Location: index.html?registered=1");
        exit;
    }

    // ============================================
    // IF ERRORS — PASS BACK VIA SESSION + JSON
    // ============================================
    $_SESSION['register_errors'] = $errors;
    $_SESSION['register_old']    = [
        'full_name' => $full_name,
        'email'     => $email,
        'phone'     => $phone,
    ];

    // Send errors and old values as JSON for JS to read
    echo "<script>
        sessionStorage.setItem('register_errors', JSON.stringify(" . json_encode($errors) . "));
        sessionStorage.setItem('register_old', JSON.stringify(" . json_encode([
            'full_name' => $full_name,
            'email'     => $email,
            'phone'     => $phone,
        ]) . "));
        window.location.href = 'register.html';
    </script>";
    exit;
}
?>