<?php
// ============================================================
// eliminar_genero.php - CORREGIDO (Usa IDs para verificar uso)
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id'])) {
    echo json_encode(['success' => false, 'message' => 'ID de género no proporcionado.']);
    exit;
}

$id = intval($data['id']);

// Verificar si hay libros usando este género (por ID)
// ANTES: Buscaba por nombre (ERROR) -> AHORA: Busca por genero_id
$checkStmt = $conn->prepare("SELECT COUNT(*) as total FROM libros WHERE genero_id = ?");
$checkStmt->bind_param("i", $id);
$checkStmt->execute();
$result = $checkStmt->get_result();
$row = $result->fetch_assoc();
$checkStmt->close();

if ($row['total'] > 0) {
    echo json_encode(['success' => false, 'message' => "No se puede eliminar. Hay {$row['total']} libro(s) usando este género."]);
    exit;
}

// Eliminar género
$stmt = $conn->prepare("DELETE FROM generos WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        echo json_encode(['success' => true, 'message' => 'Género eliminado correctamente.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Género no encontrado.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Error al eliminar el género.']);
}

$stmt->close();
$conn->close();
