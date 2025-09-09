<?php
header('Content-Type: application/json');
$id = $_GET['id'] ?? '';
$fn = 'forms/' . preg_replace('/[^a-zA-Z0-9_\\-]/','_', $id) . '.json';
if (file_exists($fn)) {
    echo file_get_contents($fn);
} else {
    http_response_code(404);
    echo json_encode(['error'=>'not found']);
}
?>