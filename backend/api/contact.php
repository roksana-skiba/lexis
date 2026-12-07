<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Method not allowed']);
}

$data = json_input();
require_fields($data, ['name', 'email', 'message']);

$name    = trim((string)$data['name']);
$email   = filter_var(trim($data['email']), FILTER_VALIDATE_EMAIL);
$subject = trim((string)($data['subject'] ?? ''));
$message = trim((string)$data['message']);

if (!$email)                     respond(400, ['error' => 'Nieprawidłowy email']);
if (mb_strlen($name)    < 2)     respond(400, ['error' => 'Imię musi mieć min. 2 znaki']);
if (mb_strlen($message) < 5)     respond(400, ['error' => 'Wiadomość musi mieć min. 5 znaków']);
if (mb_strlen($message) > 5000)  respond(400, ['error' => 'Wiadomość jest zbyt długa']);

$ip = $_SERVER['REMOTE_ADDR']     ?? null;
$ua = substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 255);

try {
    $pdo = db();
    $stmt = $pdo->prepare(
        'INSERT INTO contact_messages
         (name, email, subject, message, ip_address, user_agent)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$name, $email, $subject ?: null, $message, $ip, $ua]);

    respond(201, ['success' => true, 'message' => 'Wiadomość zapisana']);
} catch (PDOException $e) {
    respond(500, ['error' => 'Błąd serwera']);
}
