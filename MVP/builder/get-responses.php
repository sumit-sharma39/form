<?php
header('Content-Type: application/json');
$id = $_GET['id'] ?? '';
$fn = 'responses/' . preg_replace('/[^a-zA-Z0-9_\\-]/','_', $id) . '.json';
if (file_exists($fn)) {
    echo file_get_contents($fn);
} else {
    echo json_encode([]);
}
?>