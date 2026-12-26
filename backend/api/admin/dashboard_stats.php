
<?php

require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../config/session.php";

header("Content-Type: application/json; charset=UTF-8");

// Check admin session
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

    // Connect using your existing Database class
    $database = new Database();
    $pdo = $database->connect();

    // Total customers
    $customers = $pdo->query("
        SELECT COUNT(*)
        FROM users
        WHERE role = 'customer'
    ")->fetchColumn();

    // Total products
    $products = $pdo->query("
        SELECT COUNT(*)
        FROM products
    ")->fetchColumn();

    // Active products
    $activeProducts = $pdo->query("
        SELECT COUNT(*)
        FROM products
        WHERE product_status = 'active'
    ")->fetchColumn();

    // Total orders
    $orders = $pdo->query("
        SELECT COUNT(*)
        FROM orders
    ")->fetchColumn();

    // Total order value
    $revenue = $pdo->query("
        SELECT COALESCE(SUM(total_amount), 0)
        FROM orders
    ")->fetchColumn();

    // Recent orders
    $recentOrders = $pdo->query("
        SELECT
            id,
            order_number,
            customer_name,
            total_amount,
            order_status,
            payment_status,
            order_date
        FROM orders
        ORDER BY order_date DESC
        LIMIT 5
    ")->fetchAll();

    echo json_encode([
        "success" => true,
        "stats" => [
            "customers" => (int)$customers,
            "products" => (int)$products,
            "active_products" => (int)$activeProducts,
            "orders" => (int)$orders,
            "total_order_value" => (float)$revenue
        ],
        "recent_orders" => $recentOrders
    ]);

} catch (Throwable $e) {

    error_log("Dashboard API error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to load dashboard statistics."
    ]);
}

?>
