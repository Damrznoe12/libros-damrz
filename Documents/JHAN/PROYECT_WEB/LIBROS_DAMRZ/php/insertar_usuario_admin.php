<?php
// ============================================================
// insertar_usuario_admin.php - SIN HASH (TEXTO PLANO)
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    jsonResponse(false, "Datos incompletos.");
}

$nombre = isset($data['nombre']) ? sanitizeInput($data['nombre']) : '';
$email = isset($data['email']) ? sanitizeInput($data['email']) : '';
$password = isset($data['password']) ? $data['password'] : ''; // Texto plano
$rol = isset($data['rol']) ? $data['rol'] : 'cliente';
$fecha_nacimiento = isset($data['fecha_nacimiento']) ? $data['fecha_nacimiento'] : date('Y-m-d');

// Validaciones
if (empty($nombre) || empty($email) || empty($password)) {
    jsonResponse(false, "Nombre, email y contraseña son obligatorios.");
}

if (!validateEmail($email)) {
    jsonResponse(false, "Formato de email inválido.");
}

if (strlen($password) < 4) {
    jsonResponse(false, "La contraseña debe tener al menos 4 caracteres.");
}

// Validar rol permitido
$rolesPermitidos = ['cliente', 'usuario', 'admin'];
if (!in_array($rol, $rolesPermitidos)) {
    jsonResponse(false, "Rol inválido.");
}

// Verificar email duplicado
$stmtCheck = $conn->prepare("SELECT id FROM usuarios WHERE email = ?");
if (!$stmtCheck) {
    handleDatabaseError($stmtCheck, "verificar email");
}

$stmtCheck->bind_param("s", $email);
$stmtCheck->execute();
$stmtCheck->store_result();

if ($stmtCheck->num_rows > 0) {
    $stmtCheck->close();
    $conn->close();
    jsonResponse(false, "Este correo ya está registrado.");
}
$stmtCheck->close();

// Insertar usuario (TEXTO PLANO - SIN HASH)
$stmt = $conn->prepare(
    "INSERT INTO usuarios (nombre, email, password, fecha_nacimiento, rol, estado, fecha_registro) 
    VALUES (?, ?, ?, ?, ?, 'activo', NOW())"
);

if (!$stmt) {
    handleDatabaseError($stmt, "insertar usuario");
}

$stmt->bind_param("sssss", $nombre, $email, $password, $fecha_nacimiento, $rol);

if ($stmt->execute()) {
    jsonResponse(true, "Usuario creado correctamente.");
} else {
    error_log("Error al crear usuario: " . $stmt->error);
    jsonResponse(false, "Error en BD al crear usuario.", null, 500);
}

$stmt->close();
$conn->close();
