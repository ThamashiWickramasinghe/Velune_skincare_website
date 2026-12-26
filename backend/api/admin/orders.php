<?php
// VÉLUNE ADMIN - ORDERS API
require_once __DIR__ . "/../../config/database.php";

$origin = "http://localhost:5173";
if (isset($_SERVER["HTTP_ORIGIN"]) && $_SERVER["HTTP_ORIGIN"] === $origin) {
    header("Access-Control-Allow-Origin: " . $origin);
    header("Vary: Origin");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") { http_response_code(204); exit; }

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        "lifetime" => 0, "path" => "/", "secure" => false,
        "httponly" => true, "samesite" => "Lax"
    ]);
    session_start();
}

function orderReply($success, $message, $extra = [], $code = 200) {
    http_response_code($code);
    echo json_encode(array_merge(["success" => $success, "message" => $message], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

$adminId = $_SESSION["admin_id"] ?? ($_SESSION["admin"]["id"] ?? null);
$isAdmin = isset($_SESSION["role"]) && $_SESSION["role"] === "admin";
if (!$adminId && !$isAdmin) orderReply(false, "Unauthorized. Please login as admin.", [], 401);

try {
    $database = new Database();
    $pdo = $database->connect();

    // Detect available columns so the endpoint can report a useful schema error
    // rather than failing with an opaque SQL exception.
    $columns = $pdo->query("SHOW COLUMNS FROM orders")->fetchAll(PDO::FETCH_COLUMN);
    $has = function($column) use ($columns) { return in_array($column, $columns, true); };

    $idColumn = $has("id") ? "id" : null;
    if (!$idColumn) orderReply(false, "The orders table must contain an id column.", [], 500);

    $statusColumn = $has("order_status") ? "order_status" : ($has("status") ? "status" : null);
    $totalColumn = $has("total_amount") ? "total_amount" : ($has("total") ? "total" : null);
    $dateColumn = $has("order_date") ? "order_date" : ($has("created_at") ? "created_at" : null);
    $numberColumn = $has("order_number") ? "order_number" : null;

    if ($_SERVER["REQUEST_METHOD"] === "POST") {
        $action = $_POST["action"] ?? "";
        if ($action !== "update_status") orderReply(false, "Invalid action.", [], 400);
        if (!$statusColumn) orderReply(false, "Your orders table has no order_status or status column. Please share its structure.", [], 500);

        $id = filter_var($_POST["id"] ?? null, FILTER_VALIDATE_INT);
        $status = trim($_POST["order_status"] ?? "");
        $allowed = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
        if (!$id || !in_array($status, $allowed, true)) orderReply(false, "Invalid order or status.", [], 422);

        $stmt = $pdo->prepare("UPDATE orders SET `$statusColumn` = ? WHERE `$idColumn` = ?");
        $stmt->execute([$status, $id]);
        if ($stmt->rowCount() === 0) {
            $check = $pdo->prepare("SELECT `$idColumn` FROM orders WHERE `$idColumn` = ?");
            $check->execute([$id]);
            if (!$check->fetch()) orderReply(false, "Order not found.", [], 404);
        }
        orderReply(true, "Order status updated successfully.");
    }

    if ($_SERVER["REQUEST_METHOD"] !== "GET") orderReply(false, "Method not allowed.", [], 405);

    $customerNameColumn = $has("customer_name") ? "customer_name" : null;
    $customerEmailColumn = $has("customer_email") ? "customer_email" : null;
    $customerPhoneColumn = $has("customer_phone") ? "customer_phone" : null;

    $select = ["o.`$idColumn` AS id"];
    $select[] = $numberColumn ? "o.`$numberColumn` AS order_number" : "o.`$idColumn` AS order_number";
    $select[] = $totalColumn ? "o.`$totalColumn` AS total_amount" : "0 AS total_amount";
    $select[] = $dateColumn ? "o.`$dateColumn` AS order_date" : "NULL AS order_date";
    $select[] = $statusColumn ? "o.`$statusColumn` AS order_status" : "'Pending' AS order_status";

    foreach (["customer_name", "customer_email", "customer_phone", "shipping_address", "delivery_address", "address", "payment_method", "payment_status", "created_at"] as $field) {
        if ($has($field)) $select[] = "o.`$field` AS `$field`";
    }

    $sql = "SELECT " . implode(", ", $select) . " FROM orders o ORDER BY " .
        ($dateColumn ? "o.`$dateColumn`" : "o.`$idColumn`") . " DESC";
    $orders = $pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC);

    // If customer details are not stored on the order row, attach them from users using customer_id.
    if ($has("customer_id")) {
        $userColumns = $pdo->query("SHOW COLUMNS FROM users")->fetchAll(PDO::FETCH_COLUMN);
        $userName = in_array("full_name", $userColumns, true) ? "full_name" : null;
        $userEmail = in_array("email", $userColumns, true) ? "email" : null;
        $userPhone = in_array("phone", $userColumns, true) ? "phone" : null;
        if ($userName || $userEmail || $userPhone) {
            $fields = array_filter([$userName, $userEmail, $userPhone]);
            $uSql = "SELECT id, " . implode(", ", array_map(fn($f) => "`$f`", $fields)) . " FROM users WHERE id = ?";
            $uStmt = $pdo->prepare($uSql);
            foreach ($orders as &$order) {
                $uStmt->execute([$order["customer_id"] ?? null]);
                $user = $uStmt->fetch(PDO::FETCH_ASSOC) ?: [];
                $order["customer_name"] = $order["customer_name"] ?? ($user[$userName] ?? "Customer");
                $order["customer_email"] = $order["customer_email"] ?? ($user[$userEmail] ?? "");
                $order["customer_phone"] = $order["customer_phone"] ?? ($user[$userPhone] ?? "");
            }
            unset($order);
        }
    }

    $id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);
    if ($id) {
        foreach ($orders as $order) {
            if ((int)$order["id"] === (int)$id) orderReply(true, "Order details loaded.", ["order" => $order]);
        }
        orderReply(false, "Order not found.", [], 404);
    }

    $count = count($orders);
    $pending = 0; $processing = 0; $completed = 0;
    foreach ($orders as $order) {
        $status = strtolower(trim($order["order_status"] ?? "pending"));
        if ($status === "pending") $pending++;
        if (in_array($status, ["processing", "shipped"], true)) $processing++;
        if (in_array($status, ["delivered", "completed"], true)) $completed++;
    }

    orderReply(true, "Orders loaded successfully.", [
        "orders" => $orders,
        "stats" => ["total" => $count, "pending" => $pending, "processing" => $processing, "completed" => $completed]
    ]);
} catch (Throwable $e) {
    error_log("VÉLUNE orders API error: " . $e->getMessage());
    orderReply(false, "Unable to load orders. Check that the orders table exists and its columns match your database.", [], 500);
}
?>
