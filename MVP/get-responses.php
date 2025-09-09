<?php
header('Content-Type: application/json');
$id = $_GET['id'] ?? '';
$fn = __DIR__ . '/responses/' . preg_replace('/[^a-zA-Z0-9_\-]/','_', $id) . '.txt';
$out = [];
if (file_exists($fn)) {
  $content = file($fn, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
  $entry = [];
  foreach ($content as $line){
    if (strpos($line, '-------------------------') !== false){
      if (!empty($entry)){
        $out[] = $entry;
        $entry = [];
      }
      continue;
    }
    if (strpos($line, ':') !== false){
      list($k,$v) = explode(':',$line,2);
      $entry[trim($k)] = trim($v);
    }
  }
  if (!empty($entry)) $out[]=$entry;
}
echo json_encode($out);
?>