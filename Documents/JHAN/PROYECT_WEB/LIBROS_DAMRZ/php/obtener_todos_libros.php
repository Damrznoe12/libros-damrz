<?php
// ============================================================
// obtener_todos_libros.php - CORREGIDO (Incluye genero_id)
// ============================================================
header('Content-Type: application/json; charset=utf-8');
require_once 'conexion.php';

// CONSULTA SQL CORREGIDA:
// Hemos agregado 'l.genero_id' para que el filtro de JavaScript funcione.
$sql = "SELECT
            l.id,
            l.titulo,
            l.autor,
            l.genero_id,          /* <--- ¡ESTA LÍNEA ES LA QUE FALTABA! */
            g.nombre AS genero,
            l.precio,
            l.imagen,
            l.archivo_pdf
        FROM libros l
        INNER JOIN generos g ON l.genero_id = g.id
        ORDER BY l.id DESC";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode(['error' => 'Error preparando la consulta SQL']);
    exit;
}

$stmt->execute();
$result = $stmt->get_result();

$libros = [];
while ($row = $result->fetch_assoc()) {
    // Validar imagen
    if (empty($row['imagen']) || $row['imagen'] == 'null') {
        $row['imagen'] = 'img/Img_PorDefecto.png';
    }
    // Validar precio
    if ($row['precio'] === null || $row['precio'] === '') {
        $row['precio'] = '0.00';
    }
    $libros[] = $row;
}

echo json_encode($libros, JSON_UNESCAPED_UNICODE);

$stmt->close();
$conn->close();
