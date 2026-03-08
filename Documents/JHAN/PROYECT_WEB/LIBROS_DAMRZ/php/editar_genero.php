<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Incluir conexión a la base de datos
require_once 'conexion.php';

// Obtener datos del request
$json = file_get_contents('php://input');
$data = json_decode($json, true);

// Validar datos recibidos
if (!isset($data['id']) || !isset($data['nombre'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Datos incompletos. Se requiere ID y nombre.'
    ]);
    exit;
}

$id = intval($data['id']);
$nombre = trim($data['nombre']);

// Validar que el nombre no esté vacío
if (empty($nombre)) {
    echo json_encode([
        'success' => false,
        'message' => 'El nombre del género no puede estar vacío.'
    ]);
    exit;
}

// Verificar que el género existe
$stmt = $conn->prepare("SELECT id FROM generos WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode([
        'success' => false,
        'message' => 'El género no existe.'
    ]);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();

// Verificar que no exista otro género con el mismo nombre (excepto el actual)
$stmt = $conn->prepare("SELECT id FROM generos WHERE nombre = ? AND id != ?");
$stmt->bind_param("si", $nombre, $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Ya existe otro género con ese nombre.'
    ]);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();

// Actualizar el género
$stmt = $conn->prepare("UPDATE generos SET nombre = ? WHERE id = ?");
$stmt->bind_param("si", $nombre, $id);

if ($stmt->execute()) {
    // También actualizar los libros que tengan este género (por si cambió el nombre)
    $stmtUpdate = $conn->prepare("UPDATE libros SET genero = ? WHERE genero = (SELECT nombre FROM generos WHERE id = ?)");
    // Nota: Esta query puede no funcionar en todas las versiones de MySQL
    // Alternativa más compatible:
    $conn->query("UPDATE libros l
                INNER JOIN generos g ON l.genero = g.nombre
                SET l.genero = '$nombre'
                WHERE g.id = $id");

    echo json_encode([
        'success' => true,
        'message' => 'Género actualizado correctamente.'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Error al actualizar el género: ' . $stmt->error
    ]);
}

$stmt->close();
$conn->close();
