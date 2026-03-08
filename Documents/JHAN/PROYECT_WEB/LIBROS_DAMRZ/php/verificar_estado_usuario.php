<?php
// ============================================================
// verificar_estado_usuario.php - SEGURO
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id <= 0) {
    jsonResponse(false, 'ID no válido.', ['status' => 'error']);
}

$stmt = $conn->prepare("SELECT estado FROM usuarios WHERE id = ?");
if (!$stmt) {
    handleDatabaseError($stmt, "verificar estado de usuario");
}

$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    echo json_encode([
        'status' => 'success',
        'estado_cuenta' => $row['estado']
    ], JSON_UNESCAPED_UNICODE);
} else {
    // Usuario eliminado
    echo json_encode(['status' => 'deleted'], JSON_UNESCAPED_UNICODE);
}

$stmt->close();
$conn->close();
