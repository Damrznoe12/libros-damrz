<?php
// ============================================================
// obtener_destacados.php - CORREGIDO (Con JOIN y Popularidad)
// ============================================================
header('Content-Type: application/json; charset=utf-8');
require_once 'conexion.php';

error_reporting(0); // Ocultar warnings para no ensuciar el JSON

// 1. CONSULTA PRINCIPAL: Libros más populares (los que más gente tiene agregados)
//    - Usamos LEFT JOIN con biblioteca_usuarios para contar
//    - Usamos INNER JOIN con generos para obtener el nombre "Manga", "Terror", etc.
$sqlPrincipal = "
    SELECT
        l.id,
        l.titulo,
        l.autor,
        g.nombre AS genero,
        l.precio,
        l.imagen,
        COUNT(bu.libro_id) as popularidad
    FROM libros l
    LEFT JOIN biblioteca_usuarios bu ON l.id = bu.libro_id
    INNER JOIN generos g ON l.genero_id = g.id
    GROUP BY l.id
    ORDER BY popularidad DESC
    LIMIT 5
";

$stmt = $conn->prepare($sqlPrincipal);

if (!$stmt) {
    // 2. CONSULTA DE RESPALDO (FALLBACK):
    //    Si la anterior falla, mostramos simplemente los últimos 5 agregados.
    //    También corregida con INNER JOIN.
    $sqlFallback = "
        SELECT
            l.id,
            l.titulo,
            l.autor,
            g.nombre AS genero,
            l.precio,
            l.imagen
        FROM libros l
        INNER JOIN generos g ON l.genero_id = g.id
        ORDER BY l.id DESC
        LIMIT 5
    ";
    $stmt = $conn->prepare($sqlFallback);

    if (!$stmt) {
        // Si todo falla, devolvemos array vacío
        echo json_encode([]);
        exit;
    }
}

$stmt->execute();
$result = $stmt->get_result();

$libros = [];
while ($row = $result->fetch_assoc()) {
    // Validar imagen
    if (empty($row['imagen']) || $row['imagen'] == 'null') {
        $row['imagen'] = 'img/Img_PorDefecto.png';
    }

    // Asegurar que precio no sea null
    if ($row['precio'] === null || $row['precio'] === '') {
        $row['precio'] = '0.00';
    }

    $libros[] = $row;
}

echo json_encode($libros, JSON_UNESCAPED_UNICODE);

$stmt->close();
$conn->close();
