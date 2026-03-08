<?php
// login.php - VERSIÓN TEXTO PLANO
include 'conexion.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents("php://input"), true);

if ($data) {
    $email = $data['email'];
    $pass = $data['password'];

    // Buscamos el usuario por email
    $stmt = $conn->prepare("SELECT id, nombre, email, password, rol, estado FROM usuarios WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $usuario = $result->fetch_assoc();

        // CAMBIO AQUÍ: Comparación directa (Texto plano)
        // Si la contraseña escrita es IDÉNTICA a la de la BD
        if ($pass === $usuario['password']) {

            if ($usuario['estado'] === 'bloqueado') {
                echo json_encode(["success" => false, "message" => "Tu cuenta está bloqueada."]);
            } else {
                // Login exitoso
                unset($usuario['password']); // Quitamos la clave antes de enviarla al JS
                echo json_encode(["success" => true, "usuario" => $usuario]);
            }
        } else {
            echo json_encode(["success" => false, "message" => "Contraseña incorrecta."]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Correo no registrado."]);
    }
    $stmt->close();
} else {
    echo json_encode(["success" => false, "message" => "Error de datos."]);
}

$conn->close();
