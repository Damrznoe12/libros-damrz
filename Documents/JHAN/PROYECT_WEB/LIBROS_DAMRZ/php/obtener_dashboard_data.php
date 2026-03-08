<?php
// php/obtener_dashboard_data.php
header('Content-Type: application/json');
require_once 'conexion.php';

$response = [
    'total_ingresos' => 0,
    'libros_vendidos' => 0,
    'total_usuarios' => 0,
    'total_libros' => 0,
    'ventas_recientes' => []
];

// 1. Total de Ingresos (Suma de todas las ventas)
$sqlIngresos = "SELECT SUM(total) as total FROM ventas";
$resIngresos = $conn->query($sqlIngresos);
if ($row = $resIngresos->fetch_assoc()) {
    $response['total_ingresos'] = $row['total'] ?? 0;
}

// 2. Total de Libros Vendidos (Suma de cantidades en detalle_ventas)
$sqlVendidos = "SELECT SUM(cantidad) as total FROM detalle_ventas";
$resVendidos = $conn->query($sqlVendidos);
if ($row = $resVendidos->fetch_assoc()) {
    $response['libros_vendidos'] = $row['total'] ?? 0;
}

// 3. Conteos Simples (Usuarios y Libros en catálogo)
$resUsers = $conn->query("SELECT COUNT(*) FROM usuarios");
$response['total_usuarios'] = $resUsers ? $resUsers->fetch_row()[0] : 0;

$resLibros = $conn->query("SELECT COUNT(*) FROM libros");
$response['total_libros'] = $resLibros ? $resLibros->fetch_row()[0] : 0;

// 4. Últimas 5 Ventas (Para la tabla)
$sqlRecientes = "
    SELECT v.id, v.total, v.fecha_venta, u.nombre as usuario
    FROM ventas v
    INNER JOIN usuarios u ON v.usuario_id = u.id
    ORDER BY v.fecha_venta DESC
    LIMIT 5
";
$resRecientes = $conn->query($sqlRecientes);
if ($resRecientes) {
    while ($row = $resRecientes->fetch_assoc()) {
        $response['ventas_recientes'][] = $row;
    }
}

echo json_encode($response);
$conn->close();
