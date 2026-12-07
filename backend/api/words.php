<?php
require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$level = strtoupper(trim($_GET['level'] ?? ''));
$type  = $_GET['type'] ?? 'words';
$valid = ['A1','A2','B1','B2','C1','C2'];

if (!in_array($level, $valid, true)) {
    http_response_code(400);
    echo json_encode(['error' => 'Nieprawidłowy poziom']);
    exit;
}

try {
    $pdo = db();

    if ($type === 'quiz') {
        $stmt = $pdo->prepare(
            'SELECT id, english, polish FROM words WHERE level = ? ORDER BY RAND() LIMIT 20'
        );
        $stmt->execute([$level]);
        $selected = $stmt->fetchAll();

        $stmt2 = $pdo->prepare('SELECT polish FROM words WHERE level = ?');
        $stmt2->execute([$level]);
        $all_polish = array_column($stmt2->fetchAll(), 'polish');

        $questions = [];
        foreach ($selected as $row) {
            $distractors = array_values(array_filter($all_polish, fn($p) => $p !== $row['polish']));
            shuffle($distractors);
            $distractors = array_slice($distractors, 0, 7);
            $options = array_merge([$row['polish']], $distractors);
            shuffle($options);
            $questions[] = [
                'id'       => (int)$row['id'],
                'question' => 'What does "' . $row['english'] . '" mean in Polish?',
                'correct'  => $row['polish'],
                'options'  => $options,
            ];
        }
        echo json_encode($questions);

    } else {
        $stmt = $pdo->prepare(
            'SELECT id, english, polish, pronunciation, sentence, category
             FROM words WHERE level = ? ORDER BY id ASC'
        );
        $stmt->execute([$level]);
        $words = $stmt->fetchAll();
        foreach ($words as &$w) {
            $w['id'] = (int)$w['id'];
        }
        echo json_encode($words);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Błąd serwera']);
}