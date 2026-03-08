<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

include_once 'conexion.php';

$response = ["success" => false, "message" => ""];

try {
    // 1. Recibir datos básicos
    $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
    $titulo = $_POST['titulo'];
    $autor = $_POST['autor'];
    $precio = $_POST['precio'];
    $genero_id = $_POST['genero'];

    // Rutas actuales (en caso de edición)
    $ruta_imagen = isset($_POST['ruta_actual']) ? $_POST['ruta_actual'] : '';
    $ruta_pdf = isset($_POST['ruta_pdf_actual']) ? $_POST['ruta_pdf_actual'] : '';

    // ====================================================
    // 2. MANEJO DE IMAGEN DE PORTADA
    // ====================================================
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        $nombreArchivo = time() . "_" . basename($_FILES['imagen']['name']);
        $targetDir = "../uploads/"; // Asegúrate de que esta carpeta exista

        // Crear carpeta si no existe
        if (!file_exists($targetDir)) {
            mkdir($targetDir, 0777, true);
        }

        $targetFilePath = $targetDir . $nombreArchivo;

        if (move_uploaded_file($_FILES['imagen']['tmp_name'], $targetFilePath)) {
            // Guardamos la ruta relativa para la BD (ej: uploads/foto.jpg)
            $ruta_imagen = "uploads/" . $nombreArchivo;
        } else {
            throw new Exception("Error al subir la imagen.");
        }
    }

    // ====================================================
    // 3. MANEJO DEL PDF (ARCHIVO O LINK)
    // ====================================================

    // CASO A: Se envió una URL (Link externo)
    if (isset($_POST['pdf_url']) && !empty($_POST['pdf_url'])) {
        $ruta_pdf = $_POST['pdf_url']; // Guardamos el link directamente
    }

    // CASO B: Se subió un archivo (Esto tiene prioridad si el usuario eligió subir)
    if (isset($_FILES['pdf']) && $_FILES['pdf']['error'] === UPLOAD_ERR_OK) {
        $nombrePdf = time() . "_" . basename($_FILES['pdf']['name']);
        $targetDirPdf = "../uploads/pdfs/"; // Carpeta para PDFs

        if (!file_exists($targetDirPdf)) {
            mkdir($targetDirPdf, 0777, true);
        }

        $targetFilePdf = $targetDirPdf . $nombrePdf;

        if (move_uploaded_file($_FILES['pdf']['tmp_name'], $targetFilePdf)) {
            $ruta_pdf = "uploads/pdfs/" . $nombrePdf;
        } else {
            throw new Exception("Error al subir el PDF.");
        }
    }

    // ====================================================
    // 4. INSERTAR O ACTUALIZAR EN BASE DE DATOS
    // ====================================================
    if ($id > 0) {
        // ACTUALIZAR
        $sql = "UPDATE libros SET titulo=?, autor=?, precio=?, genero_id=?, imagen=?, archivo_pdf=? WHERE id=?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("ssdissi", $titulo, $autor, $precio, $genero_id, $ruta_imagen, $ruta_pdf, $id);
    } else {
        // INSERTAR NUEVO
        $sql = "INSERT INTO libros (titulo, autor, precio, genero_id, imagen, archivo_pdf) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("ssdiss", $titulo, $autor, $precio, $genero_id, $ruta_imagen, $ruta_pdf);
    }

    if ($stmt->execute()) {
        $response["success"] = true;
        $response["message"] = ($id > 0) ? "Libro actualizado correctamente" : "Libro creado correctamente";
    } else {
        throw new Exception("Error en BD: " . $stmt->error);
    }
} catch (Exception $e) {
    $response["message"] = $e->getMessage();
}

echo json_encode($response);
