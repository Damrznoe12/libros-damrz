<?php
// registro.php
include 'conexion.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents("php://input"), true);

if ($data) {
    $nombre = trim($data['nombre']);
    $email = trim($data['email']);
    $password = $data['password']; // Se guarda tal cual
    $fecha_nacimiento = $data['fecha'];

    // VALIDACIÓN 1: Verificar que todos los campos estén completos
    if (empty($nombre) || empty($email) || empty($password) || empty($fecha_nacimiento)) {
        echo json_encode(["success" => false, "message" => "Todos los campos son obligatorios."]);
        exit();
    }

    // VALIDACIÓN 2: Verificar formato de email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(["success" => false, "message" => "El formato del correo electrónico no es válido."]);
        exit();
    }

    // VALIDACIÓN 3: Verificar si el correo ya existe
    $stmtCheck = $conn->prepare("SELECT id FROM usuarios WHERE email = ?");
    $stmtCheck->bind_param("s", $email);
    $stmtCheck->execute();
    $stmtCheck->store_result();

    if ($stmtCheck->num_rows > 0) {
        echo json_encode(["success" => false, "message" => "El correo ya está registrado. Por favor usa otro o inicia sesión."]);
        $stmtCheck->close();
        $conn->close();
        exit();
    }
    $stmtCheck->close();

    // VALIDACIÓN 4: Verificar longitud mínima de contraseña
    if (strlen($password) < 4) {
        echo json_encode(["success" => false, "message" => "La contraseña debe tener al menos 4 caracteres."]);
        exit();
    }

    // CORRECCIÓN IMPORTANTE: Usar 'cliente' en lugar de 'usuario' según tu tabla
    $stmt = $conn->prepare("INSERT INTO usuarios (nombre, email, password, fecha_nacimiento, rol, estado) VALUES (?, ?, ?, ?, 'cliente', 'activo')");
    $stmt->bind_param("ssss", $nombre, $email, $password, $fecha_nacimiento);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "Usuario registrado correctamente."]);
    } else {
        echo json_encode(["success" => false, "message" => "Error al registrar: " . $stmt->error]);
    }

    $stmt->close();
} else {
    echo json_encode(["success" => false, "message" => "Datos incompletos."]);
}

$conn->close();
