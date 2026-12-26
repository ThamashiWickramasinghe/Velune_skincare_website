
<?php

require_once __DIR__ . "/../config/session.php";
require_once __DIR__ . "/../config/database.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Only POST requests are allowed."
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

if ($email === "" || $password === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Email and password are required."
    ]);
    exit;
}

try {

    $database = new Database();
    $db = $database->connect();

    $sql = "SELECT id, full_name, email, password, role, status
            FROM users
            WHERE email = ?
            LIMIT 1";

    $stmt = $db->prepare($sql);
    $stmt->execute([$email]);

    $admin = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$admin || !password_verify($password, $admin["password"])) {
        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" => "Invalid email or password."
        ]);
        exit;
    }

    if ($admin["role"] !== "admin") {
        http_response_code(403);

        echo json_encode([
            "success" => false,
            "message" => "Admin access denied."
        ]);
        exit;
    }

    if ($admin["status"] !== "active") {
        http_response_code(403);

        echo json_encode([
            "success" => false,
            "message" => "Your account is inactive."
        ]);
        exit;
    }

    session_regenerate_id(true);

    $_SESSION["admin_id"] = $admin["id"];
    $_SESSION["admin_name"] = $admin["full_name"];
    $_SESSION["admin_email"] = $admin["email"];
    $_SESSION["admin_role"] = $admin["role"];

    echo json_encode([
        "success" => true,
        "message" => "Admin login successful!",
        "admin" => [
            "id" => $admin["id"],
            "name" => $admin["full_name"],
            "email" => $admin["email"],
            "role" => $admin["role"]
        ]
    ]);

} catch (Throwable $e) {

    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Server error during login."
    ]);
}
?>
