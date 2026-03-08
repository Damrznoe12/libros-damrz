<?php
// cambiar_estado.php - SEGURO
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id']) || !isset($data['estado'])) {
    jsonResponse(false, "Datos incompletos.");
}

$id = intval($data['id']);
$nuevo_estado = trim($data['estado']);

// Protección del admin principal
if ($id === 1) {
    jsonResponse(false, "No se puede cambiar el estado del administrador principal.");
}

// Validar estado permitido
if ($nuevo_estado !== 'activo' && $nuevo_estado !== 'bloqueado') {
    jsonResponse(false, "Estado inválido.");
}

$stmt = $conn->prepare("UPDATE usuarios SET estado = ? WHERE id = ?");
if (!$stmt) {
    handleDatabaseError($stmt, "cambiar estado");
}

$stmt->bind_param("si", $nuevo_estado, $id);

if ($stmt->execute()) {
    jsonResponse(true, "Estado actualizado correctamente.");
} else {
    error_log("Error al cambiar estado: " . $conn->error);
    jsonResponse(false, "Error al actualizar el estado.", null, 500);
}
