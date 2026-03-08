<?php
// ============================================================
// eliminar_de_biblioteca.php - VERSIÓN CORREGIDA
// ============================================================
// ARCHIVO SEPARADO: eliminar_de_biblioteca.php

header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['usuario_id']) || !isset($data['libro_id'])) {
    jsonResponse(false, "Datos inválidos.");
}

$usuario_id = intval($data['usuario_id']);
$libro_id = intval($data['libro_id']);

// Validar IDs
if ($usuario_id <= 0 || $libro_id <= 0) {
    jsonResponse(false, "IDs inválidos.");
}

// Eliminar de biblioteca
$stmt = $conn->prepare("DELETE FROM biblioteca_usuarios WHERE usuario_id = ? AND libro_id = ?");
if (!$stmt) {
    handleDatabaseError($stmt, "eliminar de biblioteca");
}

$stmt->bind_param("ii", $usuario_id, $libro_id);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        jsonResponse(true, "Libro eliminado de tu biblioteca.");
    } else {
        jsonResponse(false, "El libro no estaba en tu biblioteca.");
    }
} else {
    error_log("Error al eliminar de biblioteca: " . $stmt->error);
    jsonResponse(false, "Error al eliminar el libro.", null, 500);
}

$stmt->close();
$conn->close();
