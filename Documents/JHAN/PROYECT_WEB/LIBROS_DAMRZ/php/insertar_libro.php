<?php
// insertar_libro_php
header('Content-Type: application/json');
require_once 'conexion.php';

try {
    // Nota: El frontend debe enviar el ID del género (ej: 7), no el nombre (ej: "Manga")
    if (!isset($_POST['titulo'], $_POST['autor'], $_POST['genero'], $_POST['precio'])) {
        throw new Exception("Faltan datos obligatorios.");
    }

    $titulo = $_POST['titulo'];
    $autor = $_POST['autor'];
    $genero_id = $_POST['genero']; // Ahora recibimos un ID
    $precio = $_POST['precio'];
    $imagenPath = 'img/Img_PorDefecto.png';

    // Manejo de imagen
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        // Asegúrate de que esta ruta sea correcta según tu estructura de carpetas
        $uploadDir = '../img/';
        if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

        $ext = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
        $fileName = uniqid() . '.' . $ext;
        $destPath = $uploadDir . $fileName;

        if (move_uploaded_file($_FILES['imagen']['tmp_name'], $destPath)) {
            // Guardamos la ruta relativa para la BD
            $imagenPath = 'img/' . $fileName;
        }
    }

    // CONSULTA CORREGIDA: Cambiamos 'genero' por 'genero_id'
    $sql = "INSERT INTO libros (titulo, autor, genero_id, precio, imagen) VALUES (?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);

    if ($stmt->execute([$titulo, $autor, $genero_id, $precio, $imagenPath])) {
        echo json_encode(['success' => true, 'message' => 'Libro agregado correctamente']);
    } else {
        throw new Exception("Error al insertar en la base de datos.");
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
