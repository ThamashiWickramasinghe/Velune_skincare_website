<?php
// VÉLUNE ADMIN - SALES REPORTS API
require_once __DIR__ . "/../../config/database.php";

$origin = "http://localhost:5173";
if (isset($_SERVER["HTTP_ORIGIN"]) && $_SERVER["HTTP_ORIGIN"] === $origin) {
    header("Access-Control-Allow-Origin: " . $origin);
    header("Vary: Origin");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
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

function reportReply($success, $message, $extra = [], $code = 200) {
    http_response_code($code);
    echo json_encode(array_merge(["success" => $success, "message" => $message], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

$adminId = $_SESSION["admin_id"] ?? ($_SESSION["admin"]["id"] ?? null);
$isAdmin = isset($_SESSION["role"]) && $_SESSION["role"] === "admin";
if (!$adminId && !$isAdmin) reportReply(false, "Unauthorized. Please login as admin.", [], 401);
if ($_SERVER["REQUEST_METHOD"] !== "GET") reportReply(false, "Method not allowed.", [], 405);

try {
    $database = new Database();
    $pdo = $database->connect();

    $columns = $pdo->query("SHOW COLUMNS FROM orders")->fetchAll(PDO::FETCH_COLUMN);
    $has = function($column) use ($columns) { return in_array($column, $columns, true); };

    $dateColumn = $has("order_date") ? "order_date" : ($has("created_at") ? "created_at" : null);
    $totalColumn = $has("total_amount") ? "total_amount" : ($has("total") ? "total" : null);
    $statusColumn = $has("order_status") ? "order_status" : ($has("status") ? "status" : null);

    if (!$dateColumn || !$totalColumn) {
        reportReply(false, "The orders table needs an order date (order_date or created_at) and total (total_amount or total) column.", [], 500);
    }

    $from = $_GET["from"] ?? date("Y-m-01", strtotime("-5 months"));
    $to = $_GET["to"] ?? date("Y-m-d");
    $validDate = function($value) {
        $date = DateTime::createFromFormat("Y-m-d", $value);
        return $date && $date->format("Y-m-d") === $value;
    };
    if (!$validDate($from) || !$validDate($to) || $from > $to) {
        reportReply(false, "Please select a valid date range.", [], 422);
    }

    $where = "DATE(`$dateColumn`) BETWEEN ? AND ?";
    $params = [$from, $to];
    $statusExpr = $statusColumn ? "LOWER(`$statusColumn`)" : "'pending'";

    $stmt = $pdo->prepare("
        SELECT
            COUNT(*) AS total_orders,
            COALESCE(SUM(CASE WHEN $statusExpr IN ('delivered','completed') THEN 1 ELSE 0 END),0) AS completed_orders,
            COALESCE(SUM(CASE WHEN $statusExpr = 'pending' THEN 1 ELSE 0 END),0) AS pending_orders,
            COALESCE(SUM(CASE WHEN $statusExpr NOT IN ('cancelled','canceled') THEN `$totalColumn` ELSE 0 END),0) AS revenue,
            COALESCE(AVG(CASE WHEN $statusExpr NOT IN ('cancelled','canceled') THEN `$totalColumn` END),0) AS average_order_value
        FROM orders WHERE $where
    ");
    $stmt->execute($params);
    $summary = $stmt->fetch(PDO::FETCH_ASSOC) ?: [];

    $monthlyStmt = $pdo->prepare("
        SELECT DATE_FORMAT(`$dateColumn`, '%Y-%m') AS month,
               COUNT(*) AS orders,
               COALESCE(SUM(CASE WHEN $statusExpr NOT IN ('cancelled','canceled') THEN `$totalColumn` ELSE 0 END),0) AS revenue
        FROM orders
        WHERE $where
        GROUP BY DATE_FORMAT(`$dateColumn`, '%Y-%m')
        ORDER BY month ASC
    ");
    $monthlyStmt->execute($params);
    $monthly = $monthlyStmt->fetchAll(PDO::FETCH_ASSOC);

    if ($statusColumn) {
        $statusStmt = $pdo->prepare("
            SELECT `$statusColumn` AS status, COUNT(*) AS count
            FROM orders WHERE $where
            GROUP BY `$statusColumn`
            ORDER BY count DESC
        ");
        $statusStmt->execute($params);
        $statuses = $statusStmt->fetchAll(PDO::FETCH_ASSOC);
    } else {
        $statuses = [["status" => "Pending", "count" => (int)($summary["total_orders"] ?? 0)]];
    }

    reportReply(true, "Reports loaded successfully.", [
        "summary" => [
            "total_orders" => (int)($summary["total_orders"] ?? 0),
            "completed_orders" => (int)($summary["completed_orders"] ?? 0),
            "pending_orders" => (int)($summary["pending_orders"] ?? 0),
            "revenue" => (float)($summary["revenue"] ?? 0),
            "average_order_value" => (float)($summary["average_order_value"] ?? 0)
        ],
        "monthly" => $monthly,
        "statuses" => $statuses,
        "top_products" => []
    ]);
} catch (Throwable $e) {
    error_log("VÉLUNE reports API error: " . $e->getMessage());
    reportReply(false, "Unable to generate reports. Check your orders table and database columns.", [], 500);
}
?>
