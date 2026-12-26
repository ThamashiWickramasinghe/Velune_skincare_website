<?php
// VÉLUNE public products API
// File location: backend/api/products.php

require_once __DIR__ . "/../config/database.php";

$allowedOrigin = "http://localhost:5173";
$origin = $_SERVER["HTTP_ORIGIN"] ?? "";

if ($origin === $allowedOrigin) {
    header("Access-Control-Allow-Origin: " . $allowedOrigin);
    header("Vary: Origin");
}

header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Accept");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);
    exit;
}

try {
    $database = new Database();
    $pdo = $database->connect();

    $sql = "
        SELECT
            id,
            product_name,
            brand,
            category,
            description,
            price,
            old_price,
            stock_quantity,
            image,
            product_status
        FROM products
        WHERE product_status = 'active'
        ORDER BY created_at DESC
    ";

    $stmt = $pdo->query($sql);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "products" => $products
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

} catch (Throwable $e) {
    error_log("VÉLUNE public products API error: " . $e->getMessage());
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to load products. Check the PHP error log."
    ]);
}
?>
