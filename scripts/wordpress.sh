#!/bin/bash
# Disposable, isolated integration lab. Never targets an existing installation.
set -euo pipefail
lab="hf-lab-$$"
db="$lab-db"
work=$(mktemp -d)
export LOCAL_PASSWORD="$(openssl rand -hex 24)"
docker network create "$lab" >/dev/null
trap 'docker rm -vf "$lab" "$db" >/dev/null 2>&1 || true; docker network rm "$lab" >/dev/null' EXIT
docker run -d --name "$db" --network "$lab" -e MARIADB_RANDOM_ROOT_PASSWORD=yes -e MARIADB_DATABASE=wp -e MARIADB_USER=wp -e MARIADB_PASSWORD=test mariadb:11 >/dev/null
docker run -d --name "$lab" --network "$lab" -p 127.0.0.1:8790:80 -e WORDPRESS_DB_HOST="$db" -e WORDPRESS_DB_USER=wp -e WORDPRESS_DB_PASSWORD=test -e WORDPRESS_DB_NAME=wp wordpress:php8.3-apache >/dev/null
HF_DEMO_PATH="$work/changed.json" bash scripts/demo.sh
node --input-type=module -e 'import {manifest} from "./scripts/package.mjs";console.log(JSON.stringify(manifest(1,"a".repeat(40))))' >"$work/site.json"
docker exec -e LOCAL_PASSWORD "$lab" php -r 'define("WP_INSTALLING",true); $_SERVER["HTTP_HOST"]="localhost:8790"; require "wp-load.php";require "wp-admin/includes/upgrade.php"; wp_install("HF Sandbox","review","review@example.invalid",true,"",getenv("LOCAL_PASSWORD"));update_option("home","http://localhost:8790");update_option("siteurl","http://localhost:8790");global $wp_rewrite; $wp_rewrite->set_permalink_structure("/%postname%/");flush_rewrite_rules();echo get_bloginfo("version");'
docker cp manager/hf-static "$lab":/var/www/html/wp-content/plugins/
docker exec "$lab" chmod -R a+rX wp-content/plugins/hf-static
docker cp scripts/bridge-test.php "$lab":/tmp/test.php
for f in site changed;do docker cp "$work/$f.json" "$lab":/tmp/; done
run_lab(){ docker exec -e HF_LOCAL_TEST=1 -e LOCAL_PASSWORD "$lab" php /tmp/test.php "$1"; }
run_lab start
run_lab interrupt
node scripts/preview-test.mjs
run_lab finish
run_lab automatic
TARGET=http://localhost:8790 npm test
LOCAL_TEST=1 node ops/health.mjs
