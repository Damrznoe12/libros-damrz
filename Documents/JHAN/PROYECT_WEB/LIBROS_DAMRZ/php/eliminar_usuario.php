<?php
// ============================================================
// eliminar_usuario.php - SEGURO
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id'])) {
    jsonResponse(false, "ID de usuario no proporcionado.");
}

$id = intval($data['id']);

// Protección del admin principal
if ($id === 1) {
    jsonResponse(false, "No puedes eliminar al administrador principal.");
}

if ($id <= 0) {
    jsonResponse(false, "ID inválido.");
}

// Eliminar usuario
$stmt = $conn->prepare("DELETE FROM usuarios WHERE id = ?");
if (!$stmt) {
    handleDatabaseError($stmt, "eliminar usuario");
}

$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        jsonResponse(true, "Usuario eliminado correctamente.");
    } else {
        jsonResponse(false, "Usuario no encontrado.");
    }
} else {
    error_log("Error al eliminar usuario: " . $conn->error);
    jsonResponse(false, "Error al eliminar usuario.", null, 500);
}

$stmt->close();
$conn->close();
