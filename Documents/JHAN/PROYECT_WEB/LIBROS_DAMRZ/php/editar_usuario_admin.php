<?php
// ============================================================
// editar_usuario_admin.php - DESBLOQUEADO (Permite editar ID 1)
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id'])) {
    jsonResponse(false, "Falta el ID del usuario.");
}

$id = intval($data['id']);
$nombre = isset($data['nombre']) ? sanitizeInput($data['nombre']) : '';
$email = isset($data['email']) ? sanitizeInput($data['email']) : '';
$rol = isset($data['rol']) ? $data['rol'] : 'cliente';
$password = isset($data['password']) ? $data['password'] : '';

// Validaciones básicas
if (empty($nombre) || empty($email)) {
    jsonResponse(false, "Nombre y email son obligatorios.");
}

if (!validateEmail($email)) {
    jsonResponse(false, "Formato de email inválido.");
}

// Validar rol
$rolesPermitidos = ['cliente', 'usuario', 'admin'];
if (!in_array($rol, $rolesPermitidos)) {
    jsonResponse(false, "Rol inválido.");
}

// Verificar email duplicado (excepto el mismo usuario)
$checkEmail = $conn->prepare("SELECT id FROM usuarios WHERE email = ? AND id != ?");
if (!$checkEmail) {
    handleDatabaseError($checkEmail, "verificar email");
}

$checkEmail->bind_param("si", $email, $id);
$checkEmail->execute();
$result = $checkEmail->get_result();

if ($result->num_rows > 0) {
    $checkEmail->close();
    $conn->close();
    jsonResponse(false, "El correo ya está registrado por otro usuario.");
}
$checkEmail->close();

// Actualizar CON o SIN contraseña
if (!empty($password)) {
    if (strlen($password) < 4) {
        jsonResponse(false, "La contraseña debe tener al menos 4 caracteres.");
    }

    $stmt = $conn->prepare("UPDATE usuarios SET nombre=?, email=?, rol=?, password=? WHERE id=?");
    $stmt->bind_param("ssssi", $nombre, $email, $rol, $password, $id);
} else {
    $stmt = $conn->prepare("UPDATE usuarios SET nombre=?, email=?, rol=? WHERE id=?");
    $stmt->bind_param("sssi", $nombre, $email, $rol, $id);
}

if ($stmt->execute()) {
    jsonResponse(true, "Usuario actualizado correctamente.");
} else {
    error_log("Error al actualizar usuario: " . $stmt->error);
    jsonResponse(false, "Error al actualizar.", null, 500);
}

$stmt->close();
$conn->close();
