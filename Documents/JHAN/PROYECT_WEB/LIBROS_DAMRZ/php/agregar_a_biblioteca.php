<?php
// agregar_a_biblioteca.php - VERSIÓN CORREGIDA Y SEGURA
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

// Verificar que el libro existe
$checkLibro = $conn->prepare("SELECT id FROM libros WHERE id = ?");
if (!$checkLibro) {
    handleDatabaseError($checkLibro, "verificar libro");
}

$checkLibro->bind_param("i", $libro_id);
$checkLibro->execute();
$checkLibro->store_result();

if ($checkLibro->num_rows === 0) {
    $checkLibro->close();
    $conn->close();
    jsonResponse(false, "El libro no existe.");
}
$checkLibro->close();

// Verificar si ya está en la biblioteca
$check = $conn->prepare("SELECT id FROM biblioteca_usuarios WHERE usuario_id = ? AND libro_id = ?");
if (!$check) {
    handleDatabaseError($check, "verificar libro en biblioteca");
}

$check->bind_param("ii", $usuario_id, $libro_id);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    $check->close();
    $conn->close();
    jsonResponse(false, "Este libro ya está en tu biblioteca.");
}
$check->close();

// Agregar a biblioteca
$stmt = $conn->prepare("INSERT INTO biblioteca_usuarios (usuario_id, libro_id, fecha_agregado) VALUES (?, ?, NOW())");
if (!$stmt) {
    handleDatabaseError($stmt, "agregar a biblioteca");
}

$stmt->bind_param("ii", $usuario_id, $libro_id);

if ($stmt->execute()) {
    jsonResponse(true, "Libro agregado a tu biblioteca.");
} else {
    error_log("Error al agregar a biblioteca: " . $stmt->error);
    jsonResponse(false, "Error al agregar el libro.", null, 500);
}

$stmt->close();
$conn->close();
