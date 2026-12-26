
<?php

require_once __DIR__ . "/../config/session.php";

if (!isset($_SESSION["admin_id"]) || $_SESSION["admin_role"] !== "admin") {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Admin login required."
    ]);
    exit;
}

echo json_encode([
    "success" => true,
    "message" => "Admin session is active.",
    "admin" => [
        "id" => $_SESSION["admin_id"],
        "name" => $_SESSION["admin_name"],
        "email" => $_SESSION["admin_email"],
        "role" => $_SESSION["admin_role"]
    ]
]);
