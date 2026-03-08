<?php
// ============================================================
// eliminar_libro.php - SEGURO
// ============================================================
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id'])) {
    jsonResponse(false, "Falta el ID del libro.");
}

$id = intval($data['id']);

if ($id <= 0) {
    jsonResponse(false, "ID inválido.");
}

// Obtener imagen para eliminarla del servidor
$stmt_img = $conn->prepare("SELECT imagen FROM libros WHERE id = ?");
if (!$stmt_img) {
    handleDatabaseError($stmt_img, "obtener imagen del libro");
}

$stmt_img->bind_param("i", $id);
$stmt_img->execute();
$result = $stmt_img->get_result();
$libro = $result->fetch_assoc();
$stmt_img->close();

// Eliminar registro de la base de datos
$stmt = $conn->prepare("DELETE FROM libros WHERE id = ?");
if (!$stmt) {
    handleDatabaseError($stmt, "eliminar libro");
}

$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    // Eliminar imagen física si existe y no es la por defecto
    if ($libro && !empty($libro['imagen']) && $libro['imagen'] !== 'img/Img_PorDefecto.png') {
        $rutaImagen = $libro['imagen'];
        if (file_exists($rutaImagen)) {
            @unlink($rutaImagen);
        }
    }

    jsonResponse(true, "Libro eliminado correctamente.");
} else {
    error_log("Error al eliminar libro: " . $conn->error);
    jsonResponse(false, "Error al eliminar: " . $conn->error, null, 500);
}

$stmt->close();
$conn->close();
