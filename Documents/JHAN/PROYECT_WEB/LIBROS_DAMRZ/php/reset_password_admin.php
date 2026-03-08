<?php
// ============================================================
// reset_password_admin.php - SIN HASH (TEXTO PLANO)
// Permite al admin CREAR una nueva contraseña para un usuario
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['usuario_id']) || !isset($data['nueva_password'])) {
    jsonResponse(false, "Datos incompletos.");
}

$usuario_id = intval($data['usuario_id']);
$nueva_password = $data['nueva_password']; // Texto plano

// Validaciones
if ($usuario_id <= 0) {
    jsonResponse(false, "ID de usuario inválido.");
}

// Proteger al admin principal
if ($usuario_id === 1) {
    jsonResponse(false, "No puedes resetear la contraseña del administrador principal.");
}

if (strlen($nueva_password) < 4) {
    jsonResponse(false, "La nueva contraseña debe tener al menos 4 caracteres.");
}

// Verificar que el usuario existe
$checkUser = $conn->prepare("SELECT nombre, email FROM usuarios WHERE id = ?");
if (!$checkUser) {
    handleDatabaseError($checkUser, "verificar usuario");
}

$checkUser->bind_param("i", $usuario_id);
$checkUser->execute();
$result = $checkUser->get_result();

if ($result->num_rows === 0) {
    $checkUser->close();
    $conn->close();
    jsonResponse(false, "Usuario no encontrado.");
}

$usuario = $result->fetch_assoc();
$checkUser->close();

// Actualizar contraseña (TEXTO PLANO - SIN HASH)
$stmt = $conn->prepare("UPDATE usuarios SET password = ? WHERE id = ?");
if (!$stmt) {
    handleDatabaseError($stmt, "actualizar contraseña");
}

$stmt->bind_param("si", $nueva_password, $usuario_id);

if ($stmt->execute()) {
    // Log de seguridad (opcional pero recomendado)
    error_log("Admin reseteó contraseña del usuario: {$usuario['email']} (ID: {$usuario_id})");

    jsonResponse(true, "Contraseña reseteada exitosamente. Notifica al usuario: {$usuario['nombre']}");
} else {
    error_log("Error al resetear contraseña: " . $stmt->error);
    jsonResponse(false, "Error al actualizar la contraseña.", null, 500);
}

$stmt->close();
$conn->close();
