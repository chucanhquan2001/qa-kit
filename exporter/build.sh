#!/bin/sh
# Dành cho người bảo trì, cần Node.js. Gộp main.js và page.html thành một file HTML chạy độc lập.
set -e
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp "$here/main.js" "$here/page.html" "$tmp/"
cd "$tmp"
npm init -y >/dev/null
npm install --silent docx@9.19.0 yaml@2.8.1 marked@16.4.1 jszip@3.10.1 esbuild@0.25.12
npx esbuild main.js --bundle --format=iife --target=chrome110 --minify --legal-comments=none --outfile=bundle.js
node -e '
const fs = require("fs");
const js = fs.readFileSync("bundle.js", "utf8").replaceAll("</script", "<\\/script");
fs.writeFileSync(process.argv[1], fs.readFileSync("page.html", "utf8").replace("/*BUNDLE*/", () => js));
' "$here/xuat-tai-lieu.html"
