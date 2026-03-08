<?php
// ============================================================
// editar_libro.php - CORREGIDO (Usa genero_id)
// ============================================================
error_reporting(0);
ini_set('display_errors', 0);
header('Content-Type: application/json');
require_once 'conexion.php';

try {
    // Validar que llegaron todos los campos obligatorios
    // NOTA: 'genero' aquí es el ID que manda el select (ej: "7")
    if (!isset($_POST['id'], $_POST['titulo'], $_POST['autor'], $_POST['genero'], $_POST['precio'])) {
        throw new Exception("Datos incompletos. Faltan campos obligatorios.");
    }

    $id = intval($_POST['id']);
    $titulo = trim($_POST['titulo']);
    $autor = trim($_POST['autor']);
    $genero_id = intval($_POST['genero']); // <--- CAMBIO: Convertimos a Entero (ID)
    $precio = floatval($_POST['precio']);

    // Validaciones
    if ($id <= 0) throw new Exception("ID de libro inválido.");
    if (empty($titulo) || empty($autor) || $genero_id <= 0) throw new Exception("Título, autor y género son obligatorios.");
    if ($precio < 0) throw new Exception("El precio no puede ser negativo.");

    // Variable para la nueva imagen
    $nuevaImagen = null;

    // Manejar imagen nueva (si se sube)
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '../img/'; // <--- OJO: Subimos un nivel si esto está en carpeta php

        if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

        $allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/gif'];
        if (!in_array($_FILES['imagen']['type'], $allowedTypes)) {
            throw new Exception("Formato no permitido. Solo JPG, PNG, WEBP, GIF.");
        }

        $ext = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
        $fileName = 'libro_' . uniqid() . '.' . $ext;
        $destPath = $uploadDir . $fileName;

        if (move_uploaded_file($_FILES['imagen']['tmp_name'], $destPath)) {
            $nuevaImagen = 'img/' . $fileName; // Ruta relativa para la BD

            // Borrar imagen vieja
            $stmtOld = $conn->prepare("SELECT imagen FROM libros WHERE id = ?");
            $stmtOld->bind_param("i", $id);
            $stmtOld->execute();
            $oldBook = $stmtOld->get_result()->fetch_assoc();
            $stmtOld->close();

            if ($oldBook && !empty($oldBook['imagen']) && $oldBook['imagen'] !== 'img/Img_PorDefecto.png') {
                $oldPath = '../' . $oldBook['imagen'];
                if (file_exists($oldPath)) @unlink($oldPath);
            }
        }
    }

    // === CONSULTAS CORREGIDAS (genero -> genero_id) ===
    if ($nuevaImagen !== null) {
        // Actualizar TODO (incluyendo imagen)
        $sql = "UPDATE libros SET titulo = ?, autor = ?, genero_id = ?, precio = ?, imagen = ? WHERE id = ?";
        $stmt = $conn->prepare($sql);
        // Tipos: s=string, s=string, i=int, d=double, s=string, i=int
        $stmt->bind_param("ssidsi", $titulo, $autor, $genero_id, $precio, $nuevaImagen, $id);
    } else {
        // Actualizar SOLO datos (sin imagen)
        $sql = "UPDATE libros SET titulo = ?, autor = ?, genero_id = ?, precio = ? WHERE id = ?";
        $stmt = $conn->prepare($sql);
        // Tipos: s=string, s=string, i=int, d=double, i=int
        $stmt->bind_param("ssidi", $titulo, $autor, $genero_id, $precio, $id);
    }

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Libro actualizado correctamente.']);
    } else {
        throw new Exception("Error SQL: " . $stmt->error);
    }

    $stmt->close();
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
$conn->close();
