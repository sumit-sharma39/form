<?php
header('Content-Type: application/json');
$data = json_decode(file_get_contents('php://input'), true);
if (!$data || !isset($data['id'])) { echo json_encode(['success'=>false,'error'=>'invalid']); exit; }
@mkdir('forms');
$fn = 'forms/' . preg_replace('/[^a-zA-Z0-9_\\-]/','_', $data['id']) . '.json';
file_put_contents($fn, json_encode($data, JSON_PRETTY_PRINT));
echo json_encode(['success'=>true]);
?>