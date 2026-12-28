<?php
namespace HFStatic;
defined('ABSPATH') || exit;
const TYPES = ['html'=>'text/html','css'=>'text/css','js'=>'application/javascript','webp'=>'image/webp','jpg'=>'image/jpeg','png'=>'image/png','xml'=>'application/xml','txt'=>'text/plain','avif'=>'image/avif','woff2'=>'font/woff2'];
const LIMIT = 6291456;
function demand($ok, $msg) {
    if (!$ok) throw new \RuntimeException($msg);
}
function validate_bundle($raw,$pin) {
    demand(strlen($raw)<=LIMIT && substr($raw,0,4)==='HF1.' && substr($raw,92,1)==="\n",'Invalid release envelope');
    $sig=base64_decode(substr($raw,4,88),true);
    $key=base64_decode($pin,true);
    $body=substr($raw,93);
    demand(strlen($key)===32 && strlen($sig)===64 && sodium_crypto_sign_verify_detached($sig,$body,$key),'Invalid signature');
    $m=json_decode($body,true,10,JSON_THROW_ON_ERROR);
    demand($m['format']===1 && is_int($m['sequence']) && $m['sequence']>0 && preg_match('/^[a-f0-9]{40}$/D',$m['commit']),'Invalid manifest');
    demand(is_array($m['files']) && count($m['files'])<=500 && is_array($m['redirects']),'Invalid file count');
    $files=[];
    foreach ($m['files'] as $f) {
        $p=$f['path'];
        demand(strlen($p)<=180 && preg_match('~^(?:[a-z0-9_-]+/)*[a-z0-9_-]+\.[a-z0-9]+$~D',$p) && !isset($files[$p]) && !preg_match('~^(wp-|xmlrpc)~',$p),'Unsafe or duplicate path');
        $ext=pathinfo($p,PATHINFO_EXTENSION);
        demand(isset(TYPES[$ext]),'Unsupported file type');
        $data=base64_decode($f['data'],true);
        demand($data!==false && strlen($data)>0 && strlen($data)<=1500000 && hash_equals(hash('sha256',$data),$f['sha256']),'Damaged file');
        if ($ext==='html' && $p!=='404.html') demand(!preg_match('/noindex|nofollow/i',$data) && str_contains($data,'rel="canonical"'),'Invalid public metadata');
        $files[$p]=$data;
    }
    foreach (['index.html','404.html','sitemap.xml','robots.txt'] as $p) demand(isset($files[$p]),'Incomplete release');
    demand(!preg_match('~^Disallow:\s*/\s*$~mi',$files['robots.txt']),'Blocked crawlers');
    foreach ($m['redirects'] as $from=>$to) {
        demand(preg_match('~^/[a-z0-9_-]+(?:/|\.xml)$~D',$from) && preg_match('~^/(?:[a-z0-9_-]+/)+$|^/sitemap\.xml$~D',$to) && isset($files[file_path($to)]) && !isset($files[file_path($from)]),'Invalid redirect');
    }
    foreach ($files as $p=>$html) {
        if (!str_ends_with($p,'.html')) continue;
        preg_match_all('~(?:src|href)="(/[^"#? ]*)~',$html,$matches);
        foreach ($matches[1] as $url)
            demand(isset($files[file_path($url)]),'Missing linked file');
    }
    unset($m['files']);
    return [$m,$files];
}
function file_path($route) {
    return substr($route,1).(str_ends_with($route,'/')?'index.html':'');
}
function table() {
    global $wpdb;
    return $wpdb->prefix.'hf_static';
}
function install() {
    global $wpdb;
    $t=table();
    demand(extension_loaded('sodium'),'Sodium required');
    demand($wpdb->query("CREATE TABLE IF NOT EXISTS $t (rev bigint unsigned NOT NULL, path varbinary(190) NOT NULL, body mediumblob NOT NULL, PRIMARY KEY (rev,path)) ENGINE=InnoDB")!==false,'Storage unavailable');
    demand($wpdb->get_var($wpdb->prepare("SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=%s",$t))==='InnoDB','InnoDB required');
    $wpdb->query("INSERT IGNORE INTO $t VALUES(0,'state','{}')");
    if (!wp_next_scheduled('hf_static_tick')) wp_schedule_event(time()+300,'hourly','hf_static_tick');
}
function read_file($rev,$path) {
    global $wpdb;
    $t=table();
    return $wpdb->get_var($wpdb->prepare("SELECT body FROM $t WHERE rev=%d AND path=%s",$rev,$path));
}
function state(){
    $json=read_file(0,'state');
    demand($json!==null,'State unavailable');
    return json_decode($json,true,10,JSON_THROW_ON_ERROR)+['pending'=>0,'active'=>0,'previous'=>0,'candidate'=>0,'highest'=>0,'auto'=>false,'pin'=>'','releases'=>[]];
}
function activate_candidate(&$s) {
    demand($s['candidate']>0 && (int)get_option('blog_public')===1,'Check staged release and WordPress visibility');
    $s['previous']=$s['active'];
    $s['pending']=$s['active']=$s['candidate'];
    $s['candidate']=0;
}
function change($op,$arg='') {
    global $wpdb;
    $t=table();
    $lock='hf_'.md5(DB_NAME.$t);
    demand($wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s,0)',$lock))==='1','Deployment busy');
    try {
        $s=state();
        if ($op==="fetch") $s["auto"]=false;
        if ($op==='cron' && (!$s['auto'] || $s['pending'])) return;
        if ($op==='verified' || $op==='failed'){
            demand($s['pending']===$arg && $s['active']===$arg,'Stale check');
            $s['pending']=0;
            if($op==='failed'){
                $s['auto']=false;
                if($s['previous']) $s['active']=$s['previous'];
                $s['previous']=0;
            }
        } elseif ($op==='cron'||$op==='fetch') {
            demand($s['pin']!=='','Set trusted key first');
            $r=wp_safe_remote_get('https://github.com/HFFab/hf-fab-website/releases/latest/download/release.json',['timeout'=>18,'limit_response_size'=>LIMIT+1,'redirection'=>4]);
            demand(!is_wp_error($r) && wp_remote_retrieve_response_code($r)===200,'Download failed');
            $arg=wp_remote_retrieve_body($r);
        }
        if (in_array($op,['cron','fetch','stage'],true)) {
            [$m,$files]=validate_bundle($arg,$s['pin']);
            $id=$m['sequence'];
            if ($id===$s['highest'] && $op==='cron') return;
            demand($id>$s['highest'],'Already seen or stale release');
            $s['releases'][$id]=$m;
            $s['candidate']=$s['highest']=$id;
            if ($op==='cron') activate_candidate($s);
        } elseif (in_array($op,['verified','failed'],true)) { /* already handled */ } elseif ($op==='pin') {
            demand(!$s['pin'] && strlen(base64_decode($arg,true))===32,'Invalid or already pinned key');
            $s['pin']=$arg;
        } elseif ($op==='publish') activate_candidate($s);
        elseif ($op==='pause') $s['auto']=false;
        elseif ($op==='enable') {
            demand($s['active'] && !$s['candidate'],'Publish preview first');
            $s['auto']=true;
        } elseif ($op==='rollback') {
            demand($s['previous']>0,'No previous static release');
            [$s['active'],$s['previous']]=[$s['previous'],$s['active']];
            $s['auto']=false;
        } elseif ($op==='recover') {
            if ($s['active']) $s['previous']=$s['active'];
            $s['active']=0;
            $s['auto']=false;
        } else throw new \RuntimeException('Unknown operation');
        if(in_array($op,['rollback','recover'],true))$s['pending']=0;
        demand($wpdb->query('START TRANSACTION')!==false,'Cannot begin');
        if (isset($files)) {
            foreach ($files as $path=>$bytes) {
                demand($wpdb->insert($t,['rev'=>$id,'path'=>$path,'body'=>$bytes])===1 && read_file($id,$path)===$bytes,'Storage verification failed');
            }
        }
        foreach ($s['releases'] as $rev=>$unused) {
            if (!in_array($rev,[$s['active'],$s['previous'],$s['candidate']],true)) {
                demand($wpdb->delete($t,['rev'=>$rev])!==false,'Cleanup failed');
                unset($s['releases'][$rev]);
            }
        }
        demand($wpdb->update($t,['body'=>wp_json_encode($s)],['rev'=>0,'path'=>'state'])!==false,'State write failed');
        demand($wpdb->query('COMMIT')!==false,'Commit failed');
    } catch (\Throwable $e) {
        $wpdb->query('ROLLBACK');
        throw $e;
    } finally {
        $wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)',$lock));
    }
}
