<?php
header('Content-Type: application/json');

$responsesDir = __DIR__ . '/responses/';
if (!file_exists($responsesDir)) { mkdir($responsesDir, 0777, true); }

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) { $data = $_POST; }

$formId = isset($data['formId']) ? preg_replace('/[^a-zA-Z0-9_\-]/','',$data['formId']) : 'unknown';
$submittedAt = date('c');

// Basic fields
$name  = $data['name'] ?? '';
$age   = $data['age'] ?? '';
$phone = $data['phone'] ?? '';
$email = $data['email'] ?? '';
$answers = $data['answers'] ?? [];

// Build text content
$lines = [];
$lines[] = "Form ID: $formId";
$lines[] = "Submitted At: $submittedAt";
$lines[] = "Name: $name";
$lines[] = "Age: $age";
$lines[] = "Phone: $phone";
$lines[] = "Email: $email";
if (is_array($answers)){
  foreach ($answers as $idx=>$item){
    if (is_array($item)){
      $q = $item['question'] ?? $idx;
      $a = $item['answer'] ?? '';
      if (is_array($a)) $a = implode(', ', $a);
      $lines[] = $q . ": " . $a;
    } else {
      $lines[] = $idx . ": " . $item;
    }
  }
}
$lines[] = "-------------------------\n";

$file = $responsesDir . $formId . '.txt';
file_put_contents($file, implode("\n", $lines), FILE_APPEND);

echo json_encode(['success'=>true]);
?>