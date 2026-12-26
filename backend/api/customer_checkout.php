
<?php
require_once __DIR__ . "/../config/database.php";

$allowedOrigin = "http://localhost:5173";

if (($_SERVER["HTTP_ORIGIN"] ?? "") === $allowedOrigin) {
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

function checkoutReply($success, $message, $extra = [], $code = 200) {
    http_response_code($code);
    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    checkoutReply(false, "Method not allowed.", [], 405);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$customerId = $_SESSION["user_id"] ?? $_SESSION["customer_id"] ?? null;

if (!$customerId || ($_SESSION["role"] ?? "") !== "customer") {
    checkoutReply(false, "Please login before placing an order.", [], 401);
}

$data = json_decode(file_get_contents("php://input"), true) ?? [];

$items = $data["items"] ?? [];
$customerName = trim($data["customer_name"] ?? "");
$customerEmail = trim($data["customer_email"] ?? "");
$customerPhone = trim($data["customer_phone"] ?? "");
$deliveryAddress = trim($data["delivery_address"] ?? "");
$paymentMethod = trim($data["payment_method"] ?? "");

if (
    !is_array($items) ||
    count($items) === 0 ||
    $customerName === "" ||
    !filter_var($customerEmail, FILTER_VALIDATE_EMAIL) ||
    $customerPhone === "" ||
    $deliveryAddress === ""
) {
    checkoutReply(false, "Please complete all checkout details.", [], 422);
}

$allowedMethods = ["Cash on Delivery", "Bank Transfer"];

if (!in_array($paymentMethod, $allowedMethods, true)) {
    checkoutReply(false, "Please select a valid payment method.", [], 422);
}

try {
    $database = new Database();
    $pdo = $database->connect();

    $pdo->beginTransaction();

    $customerStmt = $pdo->prepare("
        SELECT id, full_name, email, phone
        FROM users
        WHERE id = ? AND role = 'customer' AND status = 'active'
        LIMIT 1
    ");
    $customerStmt->execute([$customerId]);
    $customer = $customerStmt->fetch(PDO::FETCH_ASSOC);

    if (!$customer) {
        throw new RuntimeException("Customer account is not available.");
    }

    // Combine duplicate product IDs.
    $quantities = [];

    foreach ($items as $item) {
        $productId = filter_var($item["product_id"] ?? null, FILTER_VALIDATE_INT);
        $quantity = filter_var($item["quantity"] ?? null, FILTER_VALIDATE_INT);

        if (!$productId || !$quantity || $quantity < 1 || $quantity > 50) {
            throw new RuntimeException("Invalid product or quantity.");
        }

        $quantities[$productId] = ($quantities[$productId] ?? 0) + $quantity;
    }

    $orderItems = [];
    $subtotal = 0;

    foreach ($quantities as $productId => $quantity) {
        $productStmt = $pdo->prepare("
            SELECT id, product_name, brand, price, stock_quantity
            FROM products
            WHERE id = ? AND product_status = 'active'
            FOR UPDATE
        ");

        $productStmt->execute([$productId]);
        $product = $productStmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            throw new RuntimeException("A selected product is unavailable.");
        }

        if ((int)$product["stock_quantity"] < $quantity) {
            throw new RuntimeException(
                "Insufficient stock for " . $product["product_name"] . "."
            );
        }

        $unitPrice = (float)$product["price"];
        $lineTotal = $unitPrice * $quantity;
        $subtotal += $lineTotal;

        $orderItems[] = [
            "product_id" => (int)$product["id"],
            "product_name" => $product["product_name"],
            "brand" => $product["brand"],
            "unit_price" => $unitPrice,
            "quantity" => $quantity,
            "subtotal" => $lineTotal
        ];
    }

    // Set your delivery fee here.
    $shippingFee = 0;
    $total = $subtotal + $shippingFee;

    $orderNumber = "VEL-" . date("YmdHis") . "-" . random_int(100, 999);

    $orderStmt = $pdo->prepare("
        INSERT INTO orders (
            order_number,
            user_id,
            customer_name,
            customer_email,
            customer_phone,
            delivery_address,
            subtotal,
            shipping_fee,
            total_amount,
            order_status,
            payment_status,
            order_date,
            updated_at
        ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Pending', NOW(), NOW()
        )
    ");

    $orderStmt->execute([
        $orderNumber,
        $customerId,
        $customerName,
        $customerEmail,
        $customerPhone,
        $deliveryAddress,
        $subtotal,
        $shippingFee,
        $total
    ]);

    $orderId = (int)$pdo->lastInsertId();

    $itemStmt = $pdo->prepare("
        INSERT INTO order_items (
            order_id,
            product_id,
            product_name,
            brand,
            unit_price,
            quantity,
            subtotal,
            created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    ");

    $stockStmt = $pdo->prepare("
        UPDATE products
        SET stock_quantity = stock_quantity - ?
        WHERE id = ? AND stock_quantity >= ?
    ");

    foreach ($orderItems as $item) {
        $itemStmt->execute([
            $orderId,
            $item["product_id"],
            $item["product_name"],
            $item["brand"],
            $item["unit_price"],
            $item["quantity"],
            $item["subtotal"]
        ]);

        $stockStmt->execute([
            $item["quantity"],
            $item["product_id"],
            $item["quantity"]
        ]);

        if ($stockStmt->rowCount() !== 1) {
            throw new RuntimeException("Product stock changed. Please try again.");
        }
    }

    $paymentStmt = $pdo->prepare("
        INSERT INTO payments (
            order_id,
            payment_method,
            transaction_reference,
            amount,
            payment_status,
            payment_date
        ) VALUES (?, ?, NULL, ?, 'Pending', NOW())
    ");

    $paymentStmt->execute([
        $orderId,
        $paymentMethod,
        $total
    ]);

    $pdo->commit();

    checkoutReply(true, "Your order has been placed successfully.", [
        "order" => [
            "id" => $orderId,
            "order_number" => $orderNumber,
            "total_amount" => $total,
            "payment_method" => $paymentMethod,
            "order_status" => "Pending",
            "payment_status" => "Pending"
        ]
    ], 201);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log("VÉLUNE checkout error: " . $e->getMessage());

    checkoutReply(
        false,
        $e instanceof RuntimeException
            ? $e->getMessage()
            : "Unable to place your order. Please try again.",
        [],
        400
    );
}
?>
