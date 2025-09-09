<?php
// submit-response.php (text-based storage with JSON-aware input)

header('Content-Type: application/json');

// Ensure responses directory exists
$responsesDir = __DIR__ . '/responses/';
if (!file_exists($responsesDir)) { mkdir($responsesDir, 0777, true); }

// Read raw body (may be JSON from fetch)
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

// Fallback to form-encoded if not JSON
if (!is_array($data)) { $data = $_POST; }

$name  = isset($data['name']) ? trim($data['name']) : '';
$age   = isset($data['age']) ? trim($data['age']) : '';
$phone = isset($data['phone']) ? trim($data['phone']) : '';
$email = isset($data['email']) ? trim($data['email']) : '';
$formId = isset($data['formId']) ? preg_replace('/[^a-zA-Z0-9_\-]/','',$data['formId']) : 'unknown';
$submittedAt = isset($data['submittedAt']) ? $data['submittedAt'] : (isset($data['timestamp']) ? $data['timestamp'] : date('c'));

// Validate
$errors = [];
if (!preg_match('/^[a-zA-Z ]+$/', $name)) { $errors[] = 'Invalid name. Only letters and spaces allowed.'; }
if (!preg_match('/^[0-9]{1,3}$/', $age)) { $errors[] = 'Invalid age. Numbers only (0-999).'; }
if (!preg_match('/^[0-9]{10,15}$/', $phone)) { $errors[] = 'Invalid phone number. Must be 10-15 digits.'; }
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { $errors[] = 'Invalid email address.'; }

if (!empty($errors)) {
    echo json_encode(['success'=>false, 'errors'=>$errors]);
    exit;
}

// Build text content
$lines = [];
$lines[] = "Form ID: " . $formId;
$lines[] = "Submitted At: " . $submittedAt;
$lines[] = "Name: " . $name;
$lines[] = "Age: " . $age;
$lines[] = "Phone: " . $phone;
$lines[] = "Email: " . $email;
$lines[] = ""; // blank line

// Answers (array or key-value)
if (isset($data['answers']) && is_array($data['answers'])) {
    foreach ($data['answers'] as $idx => $item) {
        // item may be ['question'=>..., 'answer'=>...] or generic value
        $q = '';
        $a = '';
        if (is_array($item)) {
            $q = isset($item['question']) ? $item['question'] : (isset($item['id']) ? $item['id'] : 'Q'.($idx+1));
            $a = isset($item['answer']) ? $item['answer'] : (isset($item['value']) ? $item['value'] : '');
        } else {
            $q = 'Q'.($idx+1);
            $a = $item;
        }
        $lines[] = "Q: " . str_replace(["\r","\n"],' ',$q);
        $lines[] = "A: " . str_replace(["\r","\n"],' ',$a);
        $lines[] = "";
    }
} else {
    // Fallback: include any remaining fields
    foreach ($data as $k=>$v) {
        if (in_array($k, ['name','age','phone','email','formId','submittedAt','timestamp'])) continue;
        $lines[] = ucfirst($k) . ': ' . (is_array($v) ? json_encode($v) : $v);
    }
}

// Write file
$fname = $responsesDir . 'response_' . $formId . '_' . time() . '.txt';
file_put_contents($fname, implode("\n", $lines));

echo json_encode(['success'=>true, 'file'=>basename($fname)]);
