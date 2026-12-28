<?php
// Disposable local WordPress only, copied into the test container outside the webroot.
namespace HFStatic;
if(PHP_SAPI!=='cli'||getenv('HF_LOCAL_TEST')!=='1')exit(1);
$_SERVER['HTTP_HOST']='localhost:8790';
require '/var/www/html/wp-load.php';
require_once ABSPATH.'wp-admin/includes/plugin.php';
if(get_option('home')!=='http://localhost:8790')exit(2);
activate_plugin('hf-static/hf-static.php');
function ok($v,$label){if(!$v)throw new \Exception('FAIL '.$label);echo "PASS $label\n";}
function rejected($raw,$label){
    $old=state();
    try{change('stage',$raw);}catch(\Throwable $e){ok($old===state(),$label.' / unchanged');return;}
    throw new \Exception('Accepted '.$label);
}
global $wpdb;
$t=table();
if($argv[1]==='interrupt'){
    $wpdb->query('START TRANSACTION');
    $wpdb->insert($t,['rev'=>777,'path'=>'index.html','body'=>'partial']);
    $wpdb->update($t,['body'=>'{}'],['rev'=>0,'path'=>'state']);
    exit;
}
if($argv[1]==='start'){
    $wpdb->query("TRUNCATE TABLE $t");install();
    wp_set_password(getenv('LOCAL_PASSWORD'),1);
    $key=sodium_crypto_sign_keypair();
    change('pin',base64_encode(sodium_crypto_sign_publickey($key)));
    $secret=sodium_crypto_sign_secretkey($key);
    function signed($m){
        global $secret;
        $body=json_encode($m);
        return 'HF1.'.base64_encode(sodium_crypto_sign_detached($body,$secret))."\n".$body;
    }
    $m=json_decode(file_get_contents('/tmp/site.json'),true);
    change('stage',signed($m));change('publish');change('enable');
    $old=state();install();ok($old===state(),'activation preserves settings');
    $db2=new \wpdb(DB_USER,DB_PASSWORD,DB_NAME,DB_HOST);
    $lock='hf_'.md5(DB_NAME.$t);
    ok($db2->get_var($db2->prepare('SELECT GET_LOCK(%s,0)',$lock))==='1','second connection locked');
    try{change('pause');}catch(\Throwable $e){ok($e->getMessage()==='Deployment busy','concurrent deployment blocked');}
    $db2->get_var($db2->prepare('SELECT RELEASE_LOCK(%s)',$lock));
    ok(state()['auto'],'no competing write');
    rejected('PK' .str_repeat('x',150),'unknown archive');
    rejected(substr(signed($m),0,-1),'truncated signature payload');
    rejected(signed($m),'replay');
    $m['sequence']=2;
    foreach(['../x.html','/x.html','x.php','x.phtml','foo.php.jpg','x\\a.html','%2e%2e/x.html','index.html'] as $path){
        $bad=$m;$bad['files'][0]['path']=$path;rejected(signed($bad),$path);
    }
    $bad=$m;$bad['files'][0]['sha256']=str_repeat('0',64);rejected(signed($bad),'checksum');
    $bad=$m;$bad['files']=[];rejected(signed($bad),'incomplete');
    $bad=$m;$bad['redirects']['/bad/']='//example.com';rejected(signed($bad),'external redirect');
    $bad=$m;$bad['files']=array_values(array_filter($m['files'],fn($f)=>$f['path']!=='site.css'));rejected(signed($bad),'missing stylesheet');
    $next=json_decode(file_get_contents('/tmp/changed.json'),true);
    change('stage',signed($next));
    ok(state()['active']===1 && state()['candidate']===2,'private stage');
    ok(read_file(2,"images/waterjet.webp")===read_file(1,"images/mobile.webp") && read_file(2,"images/waterjet.webp")!==read_file(1,"images/waterjet.webp"),"changed image in staged release");
}
if($argv[1]==='finish'){
    ok(state()['active']===1 && read_file(777,'index.html')===null,'interrupted transaction recovered');
    update_option('blog_public',0);try{change('publish');}catch(\Throwable $e){}ok(state()['active']===1,'visibility conflict blocked');update_option('blog_public',1);
    change('publish');ok(state()['active']===2 && state()['previous']===1,'atomic switch');
    change('rollback');ok(state()['active']===1 && !state()['auto'],'rollback pauses');
    change('recover');ok(state()['active']===0,'emergency WordPress recovery');
    change('rollback');ok(state()['active']===1,'restore static');
}
if($argv[1]==='automatic'){
    $m=json_decode(file_get_contents('/tmp/site.json'),true);
    $m['sequence']=3;
    $key=sodium_crypto_sign_keypair();
    $s=state();$s['pin']=base64_encode(sodium_crypto_sign_publickey($key));
    $wpdb->update($t,['body'=>wp_json_encode($s)],['rev'=>0,'path'=>'state']);
    $body=json_encode($m);
    $package='HF1.'.base64_encode(sodium_crypto_sign_detached($body,sodium_crypto_sign_secretkey($key)))."\n".$body;
    add_filter('pre_http_request',function($v,$args,$url)use($package){
        $download=str_contains($url,'github.com');
        return ['response'=>['code'=>$download?200:503],'body'=>$download?$package:'','headers'=>[]];
    },10,3);
    change('enable'); do_action('hf_static_tick');
    ok(state()['active']===3,'cron with mocked GitHub response');
    do_action('hf_static_verify',3,1);
    ok(state()['active']===3,'first 503 does not roll back');
    do_action('hf_static_verify',3,2);
    ok(state()['active']===1 && !state()['auto'],'second 503 restores previous and pauses');
    change('enable');do_action('hf_static_tick');
    ok(state()['active']===1,'failed sequence never reactivated');
    change('pause');
}
