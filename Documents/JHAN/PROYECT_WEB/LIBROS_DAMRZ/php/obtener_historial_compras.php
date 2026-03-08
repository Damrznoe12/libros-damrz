<?php
// ============================================================
// obtener_historial_compras.php - CORREGIDO Y VERIFICADO
// ============================================================
header('Content-Type: application/json; charset=utf-8');
require_once 'conexion.php';

$usuario_id = isset($_GET['usuario_id']) ? intval($_GET['usuario_id']) : 0;

if ($usuario_id <= 0) {
    echo json_encode([]);
    exit;
}

// 1. Obtener VENTAS (Usando 'fecha_venta')
$sql = "SELECT id, total, fecha_venta FROM ventas WHERE usuario_id = ? ORDER BY fecha_venta DESC";
$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode([]);
    exit;
}

$stmt->bind_param("i", $usuario_id);
$stmt->execute();
$resVentas = $stmt->get_result();

$historial = [];

while ($venta = $resVentas->fetch_assoc()) {
    $venta_id = $venta['id'];

    // 2. Obtener DETALLES (Libros de esa venta)
    // Aseguramos traer título, autor y precio para la boleta
    $sqlDet = "SELECT
                l.titulo,
                l.autor,
                dv.precio_unitario as precio,
                dv.cantidad
            FROM detalle_ventas dv
            INNER JOIN libros l ON dv.libro_id = l.id
            WHERE dv.venta_id = ?";

    $stmtDet = $conn->prepare($sqlDet);
    $stmtDet->bind_param("i", $venta_id);
    $stmtDet->execute();
    $resDet = $stmtDet->get_result();

    $libros = [];
    while ($row = $resDet->fetch_assoc()) {
        $libros[] = $row;
    }

    // 3. Armar el objeto final
    $historial[] = [
        'venta_id' => $venta_id,
        'fecha_venta' => $venta['fecha_venta'], // Coincide con tu BD
        'total' => $venta['total'],
        'cantidad_libros' => count($libros),
        'libros' => $libros // Esto es vital para el botón de boleta
    ];

    $stmtDet->close();
}

echo json_encode($historial, JSON_UNESCAPED_UNICODE);

$stmt->close();
$conn->close();
