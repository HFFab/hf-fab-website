#!/bin/bash
# Build seven review-only changes outside the working tree.
set -eu
dest=$(mktemp -d)
cp -r components pages content public scripts package*.json tsconfig.json next.config.mjs "$dest"
ln -s "$PWD/node_modules" "$dest/node_modules"
output="${HF_DEMO_PATH:-$PWD/../changed.json}"
cd "$dest"
sed -i 's/(480) 760-1306/(480) 555-0100/;s/+14807601306/+14805550100/' content/business.json
sed -i 's/hero-actions"/hero-actions review-layout"/' components/Ribbon.tsx
echo '.review-layout{flex-direction:column}' >> public/site.css
cp public/images/mobile.webp public/images/waterjet.webp
echo '[{"slug":"demo","title":"Review only","description":"Offline page test","paragraphs":["Example"]}]' > content/pages.json
echo '[{"slug":"example","title":"Sample article","description":"Offline article test","author":"Test","category":"Demo","published":"2026-01-01","paragraphs":["Demo only"]}]' > content/articles.json
sed -i 's/Waterjet cutting, machining and welding in /Test title for /' pages/*path*.tsx
echo 'document.addEventListener("keydown",e=>{if(e.key==="F2")document.querySelector("dialog")?.showModal()})' >> public/site.js
npm run build
node --input-type=module -e 'import {manifest} from "./scripts/package.mjs";console.log(JSON.stringify(manifest(2,"b".repeat(40))))' > "$output"
echo "Local fixture $output in $dest"
