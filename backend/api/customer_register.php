
<?php
// VÉLUNE - CUSTOMER REGISTRATION API

require_once __DIR__ . "/../config/database.php";

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Vary: Origin");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

function sendResponse($success, $message, $extra = [], $code = 200) {
    http_response_code($code);

    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra), JSON_UNESCAPED_UNICODE);

    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Method not allowed.", [], 405);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    sendResponse(false, "Invalid registration data.", [], 400);
}

$fullName = trim($data["full_name"] ?? "");
$email = strtolower(trim($data["email"] ?? ""));
$password = $data["password"] ?? "";

if ($fullName === "" || $email === "" || $password === "") {
    sendResponse(false, "Please complete all required fields.", [], 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendResponse(false, "Please enter a valid email address.", [], 422);
}

if (strlen($password) < 6) {
    sendResponse(false, "Password must contain at least 6 characters.", [], 422);
}

try {
    $database = new Database();
    $pdo = $database->connect();

    // Check existing email
    $check = $pdo->prepare(
        "SELECT id FROM users WHERE email = ? LIMIT 1"
    );

    $check->execute([$email]);

    if ($check->fetch()) {
        sendResponse(
            false,
            "This email is already registered. Please login.",
            [],
            409
        );
    }

    // Secure password hashing
    $hashedPassword = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    // Save customer in users table
    $stmt = $pdo->prepare("
        INSERT INTO users
        (
            full_name,
            email,
            password,
            role,
            status,
            created_at,
            updated_at
        )
        VALUES
        (
            :full_name,
            :email,
            :password,
            'customer',
            'active',
            NOW(),
            NOW()
        )
    ");

    $stmt->execute([
        ":full_name" => $fullName,
        ":email" => $email,
        ":password" => $hashedPassword
    ]);

    $customerId = (int) $pdo->lastInsertId();

    sendResponse(
        true,
        "Your account has been created successfully.",
        [
            "customer" => [
                "id" => $customerId,
                "full_name" => $fullName,
                "email" => $email,
                "role" => "customer"
            ]
        ],
        201
    );

} catch (Throwable $e) {

    error_log("Customer registration error: " . $e->getMessage());

    sendResponse(
        false,
        "Unable to register your account. Please try again.",
        [],
        500
    );
}
?>
