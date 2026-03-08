<?php
// ============================================================
// procesar_compra.php - VERSIÓN CORREGIDA PARA MySQLi
// ============================================================
error_reporting(E_ALL);
ini_set('display_errors', 0);
ob_start();

require_once 'conexion.php';

ob_clean();
header('Content-Type: application/json');

try {
    // 1. Verificar conexión
    if (!isset($conn)) {
        throw new Exception("Error: Conexión no disponible");
    }

    // 2. Recibir datos
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['usuario_id']) || empty($input['carrito'])) {
        throw new Exception("Datos incompletos: Faltan usuario o carrito.");
    }

    $usuario_id = intval($input['usuario_id']);
    $carrito = $input['carrito'];

    // 3. Desactivar autocommit (iniciar transacción manual)
    $conn->autocommit(false);

    $total_venta = 0;
    $items_procesados = [];

    // 4. Validar libros y calcular total
    $stmtCheck = $conn->prepare("SELECT id, precio, titulo FROM libros WHERE id = ?");
    if (!$stmtCheck) {
        throw new Exception("Error preparando consulta: " . $conn->error);
    }

    foreach ($carrito as $item) {
        if (!isset($item['id'])) continue;

        $libro_id = intval($item['id']);
        $stmtCheck->bind_param("i", $libro_id);
        $stmtCheck->execute();
        $result = $stmtCheck->get_result();
        $libro = $result->fetch_assoc();

        if (!$libro) {
            throw new Exception("El libro con ID {$libro_id} no existe.");
        }

        // Si el precio es 0 o null, asignar precio por defecto
        $precio_unitario = floatval($libro['precio']);
        if ($precio_unitario <= 0) {
            $precio_unitario = 50.00; // Precio por defecto
        }

        $total_venta += $precio_unitario;

        $items_procesados[] = [
            'id' => $libro['id'],
            'precio' => $precio_unitario
        ];
    }
    $stmtCheck->close();

    if (empty($items_procesados)) {
        throw new Exception("No hay libros válidos en el carrito.");
    }

    // 5. Insertar venta
    $stmtVenta = $conn->prepare("INSERT INTO ventas (usuario_id, total, fecha_venta) VALUES (?, ?, NOW())");
    if (!$stmtVenta) {
        throw new Exception("Error preparando venta: " . $conn->error);
    }

    $stmtVenta->bind_param("id", $usuario_id, $total_venta);
    if (!$stmtVenta->execute()) {
        throw new Exception("Error al crear venta: " . $stmtVenta->error);
    }

    $venta_id = $conn->insert_id;
    $stmtVenta->close();

    // 6. Preparar consultas para detalles y biblioteca
    $stmtDetalle = $conn->prepare("INSERT INTO detalle_ventas (venta_id, libro_id, precio_unitario, cantidad) VALUES (?, ?, ?, 1)");
    $stmtBiblio = $conn->prepare("INSERT IGNORE INTO biblioteca_usuarios (usuario_id, libro_id, fecha_agregado) VALUES (?, ?, NOW())");

    if (!$stmtDetalle || !$stmtBiblio) {
        throw new Exception("Error preparando consultas finales.");
    }

    // 7. Procesar cada libro
    foreach ($items_procesados as $libro) {
        // Guardar detalle
        $stmtDetalle->bind_param("iid", $venta_id, $libro['id'], $libro['precio']);
        $stmtDetalle->execute();

        // Agregar a biblioteca
        $stmtBiblio->bind_param("ii", $usuario_id, $libro['id']);
        $stmtBiblio->execute();
    }

    $stmtDetalle->close();
    $stmtBiblio->close();

    // 8. Confirmar transacción
    $conn->commit();
    $conn->autocommit(true);

    echo json_encode([
        'success' => true,
        'message' => 'Compra realizada con éxito.',
        'venta_id' => $venta_id,
        'total' => $total_venta
    ]);
} catch (Exception $e) {
    // Revertir cambios
    if (isset($conn)) {
        $conn->rollback();
        $conn->autocommit(true);
    }

    error_log("Error en procesar_compra.php: " . $e->getMessage());

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}

if (isset($conn)) {
    $conn->close();
}
