
<?php

require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../config/session.php";

header("Content-Type: application/json");

if (
    !isset($_SESSION["admin_id"]) ||
    ($_SESSION["admin_role"] ?? "") !== "admin"
) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Unauthorized access."
    ]);
    exit;
}

try {

    $customers = $pdo->query("
        SELECT COUNT(*) FROM users WHERE role = 'customer'
    ")->fetchColumn();

    $products = $pdo->query("
        SELECT COUNT(*) FROM products
    ")->fetchColumn();

    $orders = $pdo->query("
        SELECT COUNT(*) FROM orders
    ")->fetchColumn();

    $revenue = $pdo->query("
        SELECT COALESCE(SUM(total_amount), 0)
        FROM orders
        WHERE status = 'completed'
    ")->fetchColumn();

    echo json_encode([
        "success" => true,
        "stats" => [
            "customers" => (int)$customers,
            "products" => (int)$products,
            "orders" => (int)$orders,
            "revenue" => (float)$revenue
        ]
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to load dashboard statistics."
    ]);
}
