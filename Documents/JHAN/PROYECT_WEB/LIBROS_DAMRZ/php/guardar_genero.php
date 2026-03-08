<?php
// ============================================================
// guardar_genero.php - VERSIÓN SEGURA
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || empty($data['nombre'])) {
    jsonResponse(false, 'El nombre del género es obligatorio.');
}

$nombre = sanitizeInput($data['nombre']);

// Validar longitud
if (strlen($nombre) < 2) {
    jsonResponse(false, 'El nombre debe tener al menos 2 caracteres.');
}

// Verificar si ya existe (SEGURO con prepared statement)
$checkStmt = $conn->prepare("SELECT id FROM generos WHERE nombre = ?");
if (!$checkStmt) {
    handleDatabaseError($checkStmt, "verificar género existente");
}

$checkStmt->bind_param("s", $nombre);
$checkStmt->execute();
$checkStmt->store_result();

if ($checkStmt->num_rows > 0) {
    $checkStmt->close();
    $conn->close();
    jsonResponse(false, 'El género ya existe.');
}
$checkStmt->close();

// Insertar género
$stmt = $conn->prepare("INSERT INTO generos (nombre) VALUES (?)");
if (!$stmt) {
    handleDatabaseError($stmt, "insertar género");
}

$stmt->bind_param("s", $nombre);

if ($stmt->execute()) {
    jsonResponse(true, 'Género agregado correctamente.');
} else {
    error_log("Error al insertar género: " . $stmt->error);
    jsonResponse(false, 'Error al guardar el género.', null, 500);
}

$stmt->close();
$conn->close();
