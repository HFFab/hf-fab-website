<?php
/**
 * Plugin Name: HF Static Release Bridge
 * Version: 2.0.0-rc1
 * Requires PHP: 8.1
 * Update URI: false
 */
namespace HFStatic;
defined('ABSPATH') || exit;
require_once __DIR__.'/release.php';
register_activation_hook(__FILE__,__NAMESPACE__.'\\install');
register_deactivation_hook(__FILE__,function(){wp_clear_scheduled_hook('hf_static_tick');});
function operate($op,$arg='') {
    try {
        change($op,$arg);
        $message='OK';
        if($op==='failed') $message=state()['active']!==$arg?'Verification failed twice. Previous release restored and updates paused.':'Verification failed twice. No prior static version. Updates paused, investigate immediately.';
        $after=state();
        if($after['pending'] && !wp_next_scheduled('hf_static_verify',[$after['pending'],1]))
            wp_schedule_single_event(time()+60,'hf_static_verify',[$after['pending'],1]);
    } catch (\Throwable $e) {
        if($op==='cron' && $e->getMessage()!=='Download failed' && $e->getMessage()!=='Deployment busy'){
            try{change('pause');}catch(\Throwable $ignored){}
        }
        $message=$e instanceof \RuntimeException ? $e->getMessage() : 'Invalid package or hosting error';
    }
    update_option('hf_static_status',gmdate('c').' '.$op.' '.$message,false);
}
add_action('hf_static_tick',function(){if(state()['auto']) operate('cron');});
add_action('admin_menu',function(){
    add_management_page('HF Static','HF Static','manage_options','hf-static',__NAMESPACE__.'\\panel');
});
function panel(){
    if (!current_user_can('manage_options')) wp_die('Forbidden');
    if ($_SERVER['REQUEST_METHOD']==='POST'){
        check_admin_referer('hf_static');
        $op=sanitize_key($_POST['operation']??'');
        if(in_array($op,['pin','fetch','publish','rollback','pause','enable','recover'],true)) operate($op,trim(wp_unslash($_POST['key']??'')));
    }
    $s=state();
    echo '<div class="wrap"><h1>HF Static Release Bridge</h1><p>'.esc_html(get_option('hf_static_status','No checks yet')).'</p>';
    if(!(int)get_option('blog_public')) echo '<p>WordPress discourages indexing. Publication blocked.</p>';
    echo '<p>Automatic updates '.($s['auto']?'enabled':'paused').'</p>';
    foreach(['active','previous','candidate'] as $k){
        $id=$s[$k];
        echo '<p>'.esc_html($k.' '.($id?$id.' '.$s['releases'][$id]['commit']:'none')).'</p>';
    }
    if ($s['candidate']) echo '<a target="_blank" rel="noopener" href="'.esc_url(home_url('/?hf_preview='.$s['candidate'])).'">Private preview</a>';
    echo '<form method="post">';
    wp_nonce_field('hf_static');
    if(!$s['pin']) {
        echo '<label>Ed25519 public key (base64, permanent) <input required name="key"></label>';
        echo '<button name="operation" value="pin">Pin trusted key</button>';
    } else {
        echo '<p>Trusted key '.esc_html($s['pin']).'</p>';
        foreach(['fetch'=>'Stage latest','publish'=>'Publish staged','enable'=>'Enable hourly updates','pause'=>'Pause','rollback'=>'Restore previous and pause','recover'=>'Return to WordPress and pause'] as $op=>$label)
            echo '<p><button class="button" name="operation" value="'.esc_attr($op).'">'.esc_html($label).'</button></p>';
    }
    echo '</form></div>';
}
add_action('wp_loaded',__NAMESPACE__.'\\serve',30);
function serve(){
    if(PHP_SAPI==='cli'||is_admin()||wp_doing_cron()||wp_doing_ajax()||defined('WP_CLI')||defined('XMLRPC_REQUEST'))return;
    $route=explode('?',$_SERVER['REQUEST_URI']??'/',2)[0];
    if(preg_match('~^/(?:wp-admin(?:/|$)|wp-login\.php|wp-json(?:/|$)|wp-cron\.php)~',$route))return;
    $private=isset($_GET['hf_preview']);
    $s=state();
    $id=$s['active'];
    if($private){
        nocache_headers();
        header('X-Robots-Tag: noindex, nofollow');
        header('Vary: Cookie');
        $id=$s['candidate'];
        if(!$id || $_GET['hf_preview']!==(string)$id || !current_user_can('manage_options')){status_header(403);exit;}
    }
    if(!$id)return;
    if(!defined('DONOTCACHEPAGE'))define('DONOTCACHEPAGE',true);
    if(!in_array($_SERVER['REQUEST_METHOD'],['GET','HEAD'],true)){status_header(405);header('Allow: GET, HEAD');exit;}
    $redirects=$s['releases'][$id]['redirects'];
    $slash=$route.'/';
    $target=$redirects[$route]??$redirects[$slash]??null;
    if(!$target && !str_ends_with($route,'/') && preg_match('~^/[a-z0-9/_-]+$~D',$route) && read_file($id,file_path($slash))!==null)$target=$slash;
    if($target){wp_safe_redirect($target.($private?'?hf_preview='.$id:''),$private?302:301);exit;}
    $file=file_path($route);
    $data=preg_match('~^/(?:[a-z0-9_-]+/)*[a-z0-9_.-]*$~D',$route) && !str_ends_with($route,'.html')?read_file($id,$file):null;
    if($data===null){$file='404.html';$data=read_file($id,$file);status_header(404);}
    else status_header(200);
    $ext=pathinfo($file,PATHINFO_EXTENSION);
    header('Content-Type: '.TYPES[$ext].($ext==='html'?'; charset=UTF-8':''));
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header('X-HF-Release: '.$id);
    if(!$private){
        header('Cache-Control: no-cache, must-revalidate');
        if($file==='robots.txt'||$file==='sitemap.xml')header('Access-Control-Allow-Origin: *');
        if($ext!=='html'){
            $etag='"'.hash('sha256',$data).'"';
            header('ETag: '.$etag);
            if(($_SERVER['HTTP_IF_NONE_MATCH']??'')===$etag){status_header(304);exit;}
        }
        if(!(int)get_option('blog_public'))header('X-Robots-Tag: noindex, nofollow');
    }
    if($ext==='html'){
        $origin=$private?"data:":"'self'";
        $connect=(!$private && defined('HF_ANALYTICS_ALLOWED') && HF_ANALYTICS_ALLOWED)?"https://www.googletagmanager.com":"";
        $dest=$connect?"https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com":"";
        $crawler=esc_url_raw(home_url('/robots.txt')).' '.esc_url_raw(home_url('/sitemap.xml'));
        header("Content-Security-Policy: sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox; default-src 'none'; connect-src $crawler $dest; script-src $origin $connect; style-src $origin 'unsafe-inline'; img-src $origin https://www.keyence.com; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
        if($private){
            // Sandboxed subresources have no WordPress login cookie.
            $data=preg_replace_callback('~((?:src|href)="|srcset="|, )/([a-z0-9_./-]*)(?=[" #])~',function($m)use($id){
                $ext=pathinfo($m[2],PATHINFO_EXTENSION);
                if(isset(TYPES[$ext]) && !in_array($ext,['html','xml','txt'],true))
                    return $m[1].'data:'.TYPES[$ext].';base64,'.base64_encode(read_file($id,$m[2]));
                return $m[0].'?hf_preview='.$id;
            },$data);
        }
    }
    if($_SERVER['REQUEST_METHOD']!=='HEAD')echo $data;
    exit;
}

// Verify exact signed homepage bytes after caches settle. Ignore stale jobs.
add_action('hf_static_verify',function($id,$attempt){
    $s=state();
    if($s['pending']!==$id || $s['active']!==$id)return;
    $r=wp_remote_get(home_url('/'),['redirection'=>0,'timeout'=>10,'limit_response_size'=>1500001]);
    $pass=!is_wp_error($r) && wp_remote_retrieve_response_code($r)===200
        && wp_remote_retrieve_header($r,'x-hf-release')===(string)$id
        && !preg_match('/noindex|nofollow/i',wp_remote_retrieve_header($r,'x-robots-tag'))
        && wp_remote_retrieve_body($r)===read_file($id,'index.html');
    if(!$pass && $attempt===1){
        wp_schedule_single_event(time()+120,'hf_static_verify',[$id,2]);
        return;
    }
    operate($pass?'verified':'failed',$id);
},10,2);
