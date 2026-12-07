<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Method not allowed']);
}

$data = json_input();
require_fields($data, ['email', 'password', 'name']);

$email = filter_var(trim($data['email']), FILTER_VALIDATE_EMAIL);
if (!$email) respond(400, ['error' => 'Nieprawidłowy email']);

$password = (string)$data['password'];
if (strlen($password) < 6) respond(400, ['error' => 'Hasło musi mieć min. 6 znaków']);

$name = trim((string)$data['name']);
if (mb_strlen($name) < 2) respond(400, ['error' => 'Imię musi mieć min. 2 znaki']);

try {
    $pdo = db();
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        respond(409, ['error' => 'Konto z tym adresem już istnieje']);
    }

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare(
        'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)'
    );
    $stmt->execute([$email, $hash, $name]);
    $id = (int)$pdo->lastInsertId();

    respond(201, [
        'success' => true,
        'user' => [
            'id'    => $id,
            'email' => $email,
            'name'  => $name,
            'xp'    => 0,
            'streak'=> 0,
            'current_level' => 'A1',
        ],
    ]);
} catch (PDOException $e) {
    respond(500, ['error' => 'Błąd serwera']);
}
