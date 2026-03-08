<?php
// ============================================================
// obtener_mis_libros.php - CORREGIDO Y ROBUSTO
// ============================================================
header('Content-Type: application/json; charset=utf-8');
require_once 'conexion.php';

$usuario_id = isset($_GET['usuario_id']) ? intval($_GET['usuario_id']) : 0;

if ($usuario_id <= 0) {
    echo json_encode([]);
    exit;
}

// CONSULTA SQL MEJORADA:
// 1. Unimos biblioteca_usuarios con libros.
// 2. Unimos libros con generos (LEFT JOIN) para que no falle si el género no existe.
// 3. Traemos el PDF (archivo_pdf).
$sql = "SELECT
            l.id,
            l.titulo,
            l.autor,
            l.genero_id,
            g.nombre AS genero,  /* Traemos el nombre del género */
            l.imagen,
            l.precio,
            l.archivo_pdf,       /* Importante para el lector */
            bu.fecha_agregado
        FROM biblioteca_usuarios bu
        INNER JOIN libros l ON bu.libro_id = l.id
        LEFT JOIN generos g ON l.genero_id = g.id
        WHERE bu.usuario_id = ?
        ORDER BY bu.fecha_agregado DESC";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    // Si hay error SQL, devolvemos array vacío en vez de romper todo
    error_log("Error SQL en obtener_mis_libros: " . $conn->error);
    echo json_encode([]);
    exit;
}

$stmt->bind_param("i", $usuario_id);
$stmt->execute();
$result = $stmt->get_result();

$libros = [];
while ($row = $result->fetch_assoc()) {
    // Validar datos nulos para evitar errores en JS
    if (empty($row['imagen']) || $row['imagen'] == 'null') $row['imagen'] = 'img/Img_PorDefecto.png';
    if (empty($row['genero'])) $row['genero'] = 'General';
    if ($row['precio'] === null) $row['precio'] = '0.00';

    $libros[] = $row;
}

echo json_encode($libros, JSON_UNESCAPED_UNICODE);

$stmt->close();
$conn->close();
