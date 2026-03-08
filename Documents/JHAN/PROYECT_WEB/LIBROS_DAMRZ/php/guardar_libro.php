<?php
// ============================================================
// guardar_libro_foto.php - CORREGIDO (Usa genero_id)
// ============================================================
header('Content-Type: application/json; charset=utf-8');
require_once 'conexion.php';

try {
    // 1. Recibir datos del formulario
    $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
    $titulo = $_POST['titulo'] ?? '';
    $autor = $_POST['autor'] ?? '';

    // IMPORTANTE: El frontend envía el ID del género en este campo
    $genero_id = $_POST['genero'] ?? '';

    $precio = $_POST['precio'] ?? 0;
    $ruta_actual = $_POST['ruta_actual'] ?? 'img/Img_PorDefecto.png';

    // Validaciones básicas
    if (empty($titulo) || empty($autor) || empty($genero_id)) {
        throw new Exception("Faltan datos obligatorios (Título, Autor o Género).");
    }

    // 2. Manejo de la Imagen
    $imagenFinal = $ruta_actual; // Por defecto mantenemos la que ya tenía

    // Si el usuario subió una nueva foto...
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '../img/';

        // Crear carpeta si no existe
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $ext = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
        $fileName = uniqid('libro_') . '.' . $ext;
        $destPath = $uploadDir . $fileName;

        if (move_uploaded_file($_FILES['imagen']['tmp_name'], $destPath)) {
            // Guardamos la ruta relativa para la BD (ej: img/libro_123.jpg)
            $imagenFinal = 'img/' . $fileName;
        }
    }

    // 3. Preparar la Consulta SQL (INSERT o UPDATE)
    if ($id > 0) {
        // === MODO EDICIÓN ===
        // Usamos genero_id en lugar de genero
        $sql = "UPDATE libros SET titulo=?, autor=?, genero_id=?, precio=?, imagen=? WHERE id=?";
        $stmt = $conn->prepare($sql);

        // Tipos: s=string, s=string, i=int, d=double, s=string, i=int
        $stmt->bind_param("ssidsi", $titulo, $autor, $genero_id, $precio, $imagenFinal, $id);
    } else {
        // === MODO CREACIÓN (NUEVO) ===
        $sql = "INSERT INTO libros (titulo, autor, genero_id, precio, imagen) VALUES (?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);

        // Tipos: s=string, s=string, i=int, d=double, s=string
        $stmt->bind_param("ssids", $titulo, $autor, $genero_id, $precio, $imagenFinal);
    }

    // 4. Ejecutar y Responder
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Operación exitosa']);
    } else {
        throw new Exception("Error en la base de datos: " . $stmt->error);
    }

    $stmt->close();
    $conn->close();
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
