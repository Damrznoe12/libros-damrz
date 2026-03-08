<?php
// ============================================================
// CONFIGURACIÓN DE CONEXIÓN A BASE DE DATOS
// ============================================================

// Configuración para Docker
$servername = "db";             // <-- ¡AQUÍ ESTÁ LA MAGIA! Es el nombre del servicio en tu docker-compose.yml
$username = "usuario_libros"; // O "root" si prefieres usar el superusuario
$password = "password123";    // O "root_secreta"
$dbname = "books_orrai";    // El nombre de tu base de datos

// Para producción (InfinityFree u otro hosting), usa estas variables:
// $servername = "sql123.infinityfree.com";
// $username   = "if0_XXXXXX";
// $password   = "tu_password_del_panel";
// $dbname     = "if0_XXXXXX_books_orrai";

// ============================================================
// CREAR CONEXIÓN
// ============================================================
$conn = new mysqli($servername, $username, $password, $dbname);

// Verificar conexión
if ($conn->connect_error) {
    // Log del error (no mostrar detalles en producción)
    error_log("Error de conexión DB: " . $conn->connect_error);

    // Respuesta JSON genérica para el cliente
    header('Content-Type: application/json');
    http_response_code(500);
    die(json_encode([
        "success" => false,
        "message" => "Error de conexión al servidor. Por favor, intenta más tarde."
    ]));
}

// Configurar charset UTF-8
if (!$conn->set_charset("utf8mb4")) {
    error_log("Error cargando charset utf8mb4: " . $conn->error);
}

// ============================================================
// FUNCIONES DE UTILIDAD
// ============================================================

/**
 * Sanitiza y valida entrada de texto
 */
function sanitizeInput($data)
{
    global $conn;
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

/**
 * Valida formato de email
 */
function validateEmail($email)
{
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

/**
 * Respuesta JSON estandarizada
 */
function jsonResponse($success, $message, $data = null, $httpCode = 200)
{
    header('Content-Type: application/json');
    http_response_code($httpCode);

    $response = [
        "success" => $success,
        "message" => $message
    ];

    if ($data !== null) {
        $response = array_merge($response, $data);
    }

    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Manejo de errores de base de datos
 */
function handleDatabaseError($stmt, $operation = "operación")
{
    global $conn;
    error_log("Error en $operation: " . $conn->error);
    jsonResponse(false, "Error al procesar la solicitud. Por favor, intenta nuevamente.", null, 500);
}
