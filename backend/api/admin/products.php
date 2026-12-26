
<?php

// ==========================================
// VÉLUNE - ADMIN PRODUCT MANAGEMENT API
// ==========================================

// DATABASE CONNECTION
require_once __DIR__ . "/../../config/database.php";

// ==========================================
// CORS CONFIGURATION
// ==========================================

$allowedOrigin = "http://localhost:5173";

if (
    isset($_SERVER["HTTP_ORIGIN"]) &&
    $_SERVER["HTTP_ORIGIN"] === $allowedOrigin
) {
    header("Access-Control-Allow-Origin: $allowedOrigin");
    header("Vary: Origin");
}

header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// HANDLE PREFLIGHT REQUEST
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// ==========================================
// SESSION CONFIGURATION
// ==========================================

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        "lifetime" => 0,
        "path" => "/",
        "secure" => false,
        "httponly" => true,
        "samesite" => "Lax"
    ]);

    session_start();
}

// ==========================================
// JSON RESPONSE FUNCTION
// ==========================================

function respond($success, $message, $extra = [], $code = 200)
{
    http_response_code($code);

    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra));

    exit;
}

// ==========================================
// CHECK ADMIN AUTHENTICATION
// ==========================================

$adminId = $_SESSION["admin_id"]
    ?? ($_SESSION["admin"]["id"] ?? null);

$isAdmin = isset($_SESSION["role"]) &&
    $_SESSION["role"] === "admin";

if (!$adminId && !$isAdmin) {
    respond(
        false,
        "Unauthorized. Please login as admin.",
        [],
        401
    );
}

// ==========================================
// DATABASE CONNECTION
// ==========================================

try {

    $database = new Database();
    $pdo = $database->connect();

    // IMAGE UPLOAD DIRECTORY
    $uploadDirectory = __DIR__ . "/../../uploads/products/";

    if (!is_dir($uploadDirectory)) {
        if (!mkdir($uploadDirectory, 0775, true) && !is_dir($uploadDirectory)) {
            throw new RuntimeException("Unable to create product image directory.");
        }
    }

    // ======================================
    // IMAGE UPLOAD FUNCTION
    // ======================================

    function uploadProductImage($file, $uploadDirectory)
    {
        if (
            !$file ||
            !isset($file["error"]) ||
            $file["error"] === UPLOAD_ERR_NO_FILE
        ) {
            return null;
        }

        if ($file["error"] !== UPLOAD_ERR_OK) {
            throw new RuntimeException("Image upload failed.");
        }

        if ($file["size"] > 5 * 1024 * 1024) {
            throw new RuntimeException("Image must be smaller than 5 MB.");
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file["tmp_name"]);

        $allowed = [
            "image/jpeg" => "jpg",
            "image/png" => "png",
            "image/webp" => "webp"
        ];

        if (!isset($allowed[$mime])) {
            throw new RuntimeException(
                "Only JPG, PNG and WEBP images are allowed."
            );
        }

        $filename = "product_" .
            bin2hex(random_bytes(12)) .
            "." . $allowed[$mime];

        if (!move_uploaded_file(
            $file["tmp_name"],
            $uploadDirectory . $filename
        )) {
            throw new RuntimeException("Unable to save product image.");
        }

        return "uploads/products/" . $filename;
    }

    // ======================================
    // GET - LOAD ALL PRODUCTS
    // ======================================

    if ($_SERVER["REQUEST_METHOD"] === "GET") {

        $search = trim($_GET["search"] ?? "");

        if ($search !== "") {

            $stmt = $pdo->prepare("
                SELECT *
                FROM products
                WHERE product_name LIKE ?
                   OR brand LIKE ?
                   OR category LIKE ?
                ORDER BY created_at DESC
            ");

            $term = "%$search%";

            $stmt->execute([
                $term,
                $term,
                $term
            ]);

        } else {

            $stmt = $pdo->query("
                SELECT *
                FROM products
                ORDER BY created_at DESC
            ");
        }

        $products = $stmt->fetchAll();

        respond(
            true,
            "Products loaded successfully.",
            ["products" => $products]
        );
    }

    // ======================================
    // POST - PRODUCT ACTIONS
    // ======================================

    if ($_SERVER["REQUEST_METHOD"] === "POST") {

        $action = $_POST["action"] ?? "";

        // ==================================
        // ADD PRODUCT
        // ==================================

        if ($action === "add") {

            $name = trim($_POST["product_name"] ?? "");
            $brand = trim($_POST["brand"] ?? "");
            $category = trim($_POST["category"] ?? "");
            $description = trim($_POST["description"] ?? "");

            $price = filter_var(
                $_POST["price"] ?? null,
                FILTER_VALIDATE_FLOAT
            );

            $oldPriceInput = $_POST["old_price"] ?? "";

            $oldPrice = $oldPriceInput === ""
                ? null
                : filter_var($oldPriceInput, FILTER_VALIDATE_FLOAT);

            $stock = filter_var(
                $_POST["stock_quantity"] ?? null,
                FILTER_VALIDATE_INT
            );

            if (
                $name === "" ||
                $brand === "" ||
                $category === "" ||
                $price === false ||
                $price <= 0 ||
                (
                    $oldPriceInput !== "" &&
                    ($oldPrice === false || $oldPrice < 0)
                ) ||
                $stock === false ||
                $stock < 0
            ) {
                respond(
                    false,
                    "Please enter valid product details.",
                    [],
                    422
                );
            }

            // IMAGE IS REQUIRED WHEN ADDING
            $image = uploadProductImage(
                $_FILES["image"] ?? null,
                $uploadDirectory
            );

            if (!$image) {
                respond(
                    false,
                    "Please select a product image.",
                    [],
                    422
                );
            }

            $stmt = $pdo->prepare("
                INSERT INTO products (
                    product_name,
                    brand,
                    category,
                    description,
                    price,
                    old_price,
                    stock_quantity,
                    image,
                    product_status,
                    created_at,
                    updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', NOW(), NOW())
            ");

            $stmt->execute([
                $name,
                $brand,
                $category,
                $description,
                $price,
                $oldPrice,
                $stock,
                $image
            ]);

            respond(
                true,
                "Product added successfully.",
                [
                    "product_id" => $pdo->lastInsertId()
                ]
            );
        }

        // ==================================
        // UPDATE PRODUCT
        // ==================================

        if ($action === "update") {

            $id = filter_var(
                $_POST["id"] ?? null,
                FILTER_VALIDATE_INT
            );

            if (!$id) {
                respond(false, "Invalid product ID.", [], 422);
            }

            $stmt = $pdo->prepare("
                SELECT * FROM products WHERE id = ?
            ");

            $stmt->execute([$id]);

            $existing = $stmt->fetch();

            if (!$existing) {
                respond(false, "Product not found.", [], 404);
            }

            $name = trim($_POST["product_name"] ?? "");
            $brand = trim($_POST["brand"] ?? "");
            $category = trim($_POST["category"] ?? "");
            $description = trim($_POST["description"] ?? "");

            $price = filter_var(
                $_POST["price"] ?? null,
                FILTER_VALIDATE_FLOAT
            );

            $oldPriceInput = $_POST["old_price"] ?? "";

            $oldPrice = $oldPriceInput === ""
                ? null
                : filter_var($oldPriceInput, FILTER_VALIDATE_FLOAT);

            $stock = filter_var(
                $_POST["stock_quantity"] ?? null,
                FILTER_VALIDATE_INT
            );

            $status = $_POST["product_status"] ?? "active";

            if (
                $name === "" ||
                $brand === "" ||
                $category === "" ||
                $price === false ||
                $price <= 0 ||
                (
                    $oldPriceInput !== "" &&
                    ($oldPrice === false || $oldPrice < 0)
                ) ||
                $stock === false ||
                $stock < 0 ||
                !in_array($status, ["active", "inactive"], true)
            ) {
                respond(
                    false,
                    "Please enter valid product details.",
                    [],
                    422
                );
            }

            // KEEP EXISTING IMAGE IF NO NEW IMAGE IS SELECTED
            $newImage = uploadProductImage(
                $_FILES["image"] ?? null,
                $uploadDirectory
            );

            $image = $newImage ?? $existing["image"];

            $stmt = $pdo->prepare("
                UPDATE products SET
                    product_name = ?,
                    brand = ?,
                    category = ?,
                    description = ?,
                    price = ?,
                    old_price = ?,
                    stock_quantity = ?,
                    image = ?,
                    product_status = ?,
                    updated_at = NOW()
                WHERE id = ?
            ");

            $stmt->execute([
                $name,
                $brand,
                $category,
                $description,
                $price,
                $oldPrice,
                $stock,
                $image,
                $status,
                $id
            ]);

            respond(true, "Product updated successfully.");
        }

        // ==================================
        // DELETE / DEACTIVATE PRODUCT
        // ==================================

        if ($action === "delete") {

            $id = filter_var(
                $_POST["id"] ?? null,
                FILTER_VALIDATE_INT
            );

            if (!$id) {
                respond(false, "Invalid product ID.", [], 422);
            }

            $stmt = $pdo->prepare("
                UPDATE products
                SET product_status = 'inactive',
                    updated_at = NOW()
                WHERE id = ?
            ");

            $stmt->execute([$id]);

            if ($stmt->rowCount() === 0) {

                $check = $pdo->prepare("
                    SELECT id FROM products WHERE id = ?
                ");

                $check->execute([$id]);

                if (!$check->fetch()) {
                    respond(false, "Product not found.", [], 404);
                }
            }

            respond(
                true,
                "Product moved to inactive products."
            );
        }

        respond(false, "Invalid action.", [], 400);
    }

    respond(false, "Method not allowed.", [], 405);

} catch (Throwable $e) {

    error_log("Products API error: " . $e->getMessage());

    respond(
        false,
        "Unable to process product request.",
        [],
        500
    );
}

?>
