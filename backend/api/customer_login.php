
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

function loginReply($success, $message, $extra = [], $code = 200) {
    http_response_code($code);
    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra));
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    loginReply(false, "Method not allowed.", [], 405);
}

$data = json_decode(file_get_contents("php://input"), true) ?? [];

$email = strtolower(trim($data["email"] ?? ""));
$password = $data["password"] ?? "";

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === "") {
    loginReply(false, "Enter your email and password.", [], 422);
}

try {
    $database = new Database();
    $pdo = $database->connect();

    $stmt = $pdo->prepare("
        SELECT id, full_name, email, password, role, status
        FROM users
        WHERE email = ?
        LIMIT 1
    ");

    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (
        !$user ||
        $user["role"] !== "customer" ||
        !password_verify($password, $user["password"])
    ) {
        loginReply(false, "Invalid email or password.", [], 401);
    }

    if (strtolower($user["status"] ?? "") !== "active") {
        loginReply(false, "Your account is currently inactive.", [], 403);
    }

    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    session_regenerate_id(true);

    $_SESSION["user_id"] = (int)$user["id"];
    $_SESSION["customer_id"] = (int)$user["id"];
    $_SESSION["role"] = "customer";

    loginReply(true, "Login successful.", [
        "customer" => [
            "id" => (int)$user["id"],
            "full_name" => $user["full_name"],
            "email" => $user["email"],
            "role" => "customer"
        ]
    ]);

} catch (Throwable $e) {
    error_log("Customer login error: " . $e->getMessage());
    loginReply(false, "Unable to login. Please try again.", [], 500);
}
?>
