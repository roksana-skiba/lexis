<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Method not allowed']);
}

$data = json_input();
require_fields($data, ['email', 'password']);

$email = filter_var(trim($data['email']), FILTER_VALIDATE_EMAIL);
$password = (string)$data['password'];

if (!$email) respond(400, ['error' => 'Nieprawidłowy email']);

try {
    $pdo = db();
    $stmt = $pdo->prepare(
        'SELECT id, email, password_hash, name, xp, streak, current_level, is_active
         FROM users WHERE email = ? LIMIT 1'
    );
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        respond(401, ['error' => 'Nieprawidłowy email lub hasło']);
    }
    if (!$user['is_active']) {
        respond(403, ['error' => 'Konto zostało zablokowane']);
    }

    $pdo->prepare('UPDATE users SET last_login_at = NOW() WHERE id = ?')
        ->execute([$user['id']]);

    unset($user['password_hash'], $user['is_active']);

    // Prosty token sesyjny (do rozbudowy do JWT w przyszłości)
    $token = bin2hex(random_bytes(24));

    respond(200, [
        'success' => true,
        'token'   => $token,
        'user'    => $user,
    ]);
} catch (PDOException $e) {
    respond(500, ['error' => 'Błąd serwera']);
}
