#!/bin/sh
# Đóng gói qa-doc.src.mjs thành một file để người dùng không phải cài thư viện.
set -e
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp "$here/qa-doc.src.mjs" "$tmp/"
cd "$tmp"
npm init -y >/dev/null
npm install --silent docx@9.19.0 yaml@2.8.1 marked@16.4.1 jszip@3.10.1 esbuild@0.25.12
npx esbuild qa-doc.src.mjs --bundle --platform=node --format=esm --target=node20 --minify --legal-comments=none \
  --banner:js="/* File sinh bởi build.sh, không sửa tay */import{createRequire}from'module';const require=createRequire(import.meta.url);" --outfile="$here/qa-doc.mjs"
