<?php
header('Content-Type: application/json');
@mkdir('forms');
$files = glob('forms/*.json');
$out = [];
foreach ($files as $f) {
    $j = json_decode(file_get_contents($f), true);
    if ($j) $out[] = $j;
}
echo json_encode($out);
?>