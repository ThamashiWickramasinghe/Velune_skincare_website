
<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/database.php";

// LOCAL DEVELOPMENT ONLY.
// Delete this script after creating your first admin.

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Use POST method."
    ]);

    exit;
}

$input = json_decode(file_get_contents("php://input"), true);

$name = trim($input["full_name"] ?? "");
$email = trim($input["email"] ?? "");
$password = $input["password"] ?? "";

if (
    empty($name) ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($password) < 8
) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Enter a valid name, email and password of at least 8 characters."
    ]);

    exit;
}

try {

    $database = new Database();
    $db = $database->connect();

    // Check existing email
    $check = $db->prepare(
        "SELECT id FROM users WHERE email = ?"
    );

    $check->execute([$email]);

    if ($check->fetch()) {

        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "This email already exists."
        ]);

        exit;
    }

    // Secure password hashing
    $hashedPassword = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    // Create admin
    $sql = "INSERT INTO users
            (full_name, email, password, role, status)
            VALUES (?, ?, ?, 'admin', 'active')";

    $stmt = $db->prepare($sql);

    $stmt->execute([
        $name,
        $email,
        $hashedPassword
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Admin account created successfully!"
    ]);

} catch (Throwable $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to create admin account."
    ]);
}

?>
