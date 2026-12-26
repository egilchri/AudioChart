#!/bin/bash
# pages.sh SCRIPT.mjs ARGS...: serve this checkout, open a test browser of our own, run one script, close both
R=$(cd "$(dirname "$0")/../../../.." && pwd); P=${TMPDIR:-/tmp}/ldn-prof-$$
python3 "$(dirname "$0")/serve.py" "${ROOT:-$R/www}" 8931 >/dev/null 2>&1 & A=$!
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-port=9653 --user-data-dir="$P" --no-first-run --window-size=1200,700 --enable-precise-memory-info about:blank >/dev/null 2>&1 & B=$!
trap 'kill $B $A 2>/dev/null; wait $B 2>/dev/null; sleep 1; rm -rf "$P"' EXIT; trap 'exit 143' TERM
for i in $(seq 40); do curl -s localhost:9653/json >/dev/null && break; sleep 0.5; done
node "$@"
