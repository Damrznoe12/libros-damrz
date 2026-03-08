<?php
// ============================================================
// obtener_generos.php - SEGURO
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$stmt = $conn->prepare("SELECT id, nombre FROM generos ORDER BY nombre ASC");

if (!$stmt) {
    handleDatabaseError($stmt, "obtener géneros");
}

$stmt->execute();
$result = $stmt->get_result();

$generos = [];
while ($row = $result->fetch_assoc()) {
    $generos[] = $row;
}

echo json_encode($generos, JSON_UNESCAPED_UNICODE);

$stmt->close();
$conn->close();
