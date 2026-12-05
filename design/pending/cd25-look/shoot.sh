#!/bin/bash
# shoot.sh OUTDIR [views...]: render look.html in headless Chrome (needs a static server on :8765 at the repo root)
OUT=${1:-.}; shift; VIEWS=${@:-profile under bow3q stern3q abeam close}
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
shot() { "$CH" --headless=new --hide-scrollbars --window-size=1280,800 --virtual-time-budget=6000 --screenshot="$OUT/$1.png" "http://localhost:8765/design/pending/cd25-look/look.html?$2" >/dev/null 2>&1; }
for v in $VIEWS; do
  shot "$v" "v=$v"
  case $v in abeam|bow3q) shot "$v-sails" "v=$v&sails=1";; esac
done
ls "$OUT"
