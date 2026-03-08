<?php
// ============================================================
// obtener_usuarios.php - SEGURO
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$stmt = $conn->prepare("SELECT id, nombre, email, rol, fecha_registro, estado FROM usuarios ORDER BY id ASC");

if (!$stmt) {
    handleDatabaseError($stmt, "obtener usuarios");
}

$stmt->execute();
$result = $stmt->get_result();

$usuarios = [];
while ($row = $result->fetch_assoc()) {
    $usuarios[] = $row;
}

echo json_encode($usuarios, JSON_UNESCAPED_UNICODE);

$stmt->close();
$conn->close();
