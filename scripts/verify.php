<?php
// Offline release gate. No WordPress credentials or network access.
if (PHP_SAPI!=='cli') exit(1);
define('ABSPATH',__DIR__);
require __DIR__.'/../manager/hf-static/release.php';
$raw=file_get_contents('release.json');
[$m,$files]=HFStatic\validate_bundle($raw,getenv('HF_PUBLIC_KEY'));
if ($m['commit']!==getenv('GITHUB_SHA') || $m['sequence']!==(int)getenv('GITHUB_RUN_ID')) exit(2);
foreach ($files as $p=>$data) if(file_get_contents('out/'.$p)!==$data) exit(3);
try {HFStatic\validate_bundle(substr($raw,0,-1),getenv('HF_PUBLIC_KEY'));exit(4);}
catch(RuntimeException $e){echo "Verified signature, identity, file contents and tamper rejection.\n";}
