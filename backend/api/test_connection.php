
<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/database.php";

try {

    $database = new Database();
    $db = $database->connect();

    // Check database name
    $stmt = $db->query("SELECT DATABASE() AS database_name");
    $result = $stmt->fetch();

    echo json_encode([
        "success" => true,
        "message" => "VÉLUNE database connected successfully!",
        "database" => $result["database_name"]
    ]);

} catch (Throwable $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}

?>
