<?php
// VÉLUNE - CUSTOMER REGISTRATION API
// File: backend/api/customer_register.php

require_once __DIR__ . "/../config/database.php";

$allowedOrigin = "http://localhost:5173";
if (isset($_SERVER["HTTP_ORIGIN"]) && $_SERVER["HTTP_ORIGIN"] === $allowedOrigin) {
    header("Access-Control-Allow-Origin: " . $allowedOrigin);
    header("Vary: Origin");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

function registrationResponse($success, $message, $extra = [], $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    registrationResponse(false, "Method not allowed.", [], 405);
}

$input = json_decode(file_get_contents("php://input"), true);
if (!is_array($input)) {
    registrationResponse(false, "Invalid request data.", [], 400);
}

$fullName = trim($input["full_name"] ?? "");
$email = strtolower(trim($input["email"] ?? ""));
$password = (string)($input["password"] ?? "");

if ($fullName === "" || $email === "" || $password === "") {
    registrationResponse(false, "Please complete all required fields.", [], 422);
}
if (mb_strlen($fullName) > 150) {
    registrationResponse(false, "Your name is too long.", [], 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    registrationResponse(false, "Please enter a valid email address.", [], 422);
}
if (strlen($password) < 6) {
    registrationResponse(false, "Password must contain at least 6 characters.", [], 422);
}

try {
    $database = new Database();
    $pdo = $database->connect();

    $check = $pdo->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    $check->execute([$email]);
    if ($check->fetch(PDO::FETCH_ASSOC)) {
        registrationResponse(false, "This email address is already registered. Please login instead.", [], 409);
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $insert = $pdo->prepare("
        INSERT INTO users (full_name, email, password, role, status, created_at, updated_at)
        VALUES (:full_name, :email, :password, 'customer', 'active', NOW(), NOW())
    ");
    $insert->execute([
        ":full_name" => $fullName,
        ":email" => $email,
        ":password" => $passwordHash
    ]);

    registrationResponse(true, "Your VÉLUNE account has been created successfully.", [
        "customer" => [
            "id" => (int)$pdo->lastInsertId(),
            "full_name" => $fullName,
            "email" => $email,
            "role" => "customer"
        ]
    ], 201);

} catch (PDOException $e) {
    error_log("VÉLUNE customer registration database error: " . $e->getMessage());
    registrationResponse(false, "Unable to save your account. Please check the database configuration.", [], 500);
} catch (Throwable $e) {
    error_log("VÉLUNE customer registration error: " . $e->getMessage());
    registrationResponse(false, "An unexpected error occurred. Please try again.", [], 500);
}
?>
