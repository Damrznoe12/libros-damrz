<?php
// obtener_libros.php - VERSIÓN FINAL PARA FILTROS
header('Content-Type: application/json; charset=utf-8');
require_once 'conexion.php';

// CONSULTA SQL: Fíjate que agregamos 'l.genero_id'
$sql = "SELECT
            l.id,
            l.titulo,
            l.autor,
            l.genero_id,          /* <--- ¡ESTO ES LO QUE NECESITA TU FILTRO! */
            g.nombre AS genero,
            l.precio,
            l.imagen,
            l.archivo_pdf
        FROM libros l
        INNER JOIN generos g ON l.genero_id = g.id
        ORDER BY l.id DESC";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode(['error' => 'Error SQL']);
    exit;
}

$stmt->execute();
$result = $stmt->get_result();

$libros = [];
while ($row = $result->fetch_assoc()) {
    if (empty($row['imagen']) || $row['imagen'] == 'null') {
        $row['imagen'] = 'img/Img_PorDefecto.png';
    }
    if ($row['precio'] === null || $row['precio'] === '') {
        $row['precio'] = '0.00';
    }
    $libros[] = $row;
}

echo json_encode($libros, JSON_UNESCAPED_UNICODE);
$conn->close();
