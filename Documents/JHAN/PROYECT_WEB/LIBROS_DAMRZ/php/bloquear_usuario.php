<?php
// bloquear_usuario.php
include 'conexion.php';
$data = json_decode(file_get_contents("php://input"), true);

if ($data) {
    $id = $data['id'];
    $nuevo_estado = $data['estado']; // 'activo' o 'bloqueado'

    $stmt = $conn->prepare("UPDATE usuarios SET estado = ? WHERE id = ?");
    $stmt->bind_param("si", $nuevo_estado, $id);

    if ($stmt->execute()) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["success" => false]);
    }
}
