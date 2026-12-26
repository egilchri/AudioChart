cd /Users/edgargilchrist/tools/AudioChart/.claude/worktrees/sf-landmarks
node design/tools/longtasks/serve.mjs www 8874 >/dev/null 2>&1 & a=$!
mkdir -p /private/tmp/claude-501/s/799289212058/scratchpad/srv; ln -sfn /Users/edgargilchrist/tools/AudioChart/.claude/worktrees/sf-landmarks/www /private/tmp/claude-501/s/799289212058/scratchpad/srv/www; kill $a; node design/tools/longtasks/serve.mjs /private/tmp/claude-501/s/799289212058/scratchpad/srv 8874 >/dev/null 2>&1 & a=$!
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --use-angle=metal --enable-gpu --mute-audio --remote-debugging-port=9774 --user-data-dir=/private/tmp/claude-501/s/799289212058/scratchpad/fpprof about:blank >/dev/null 2>&1 & b=$!
sleep 4; node test/test_birdseye_footprint.mjs http://127.0.0.1:8874/www 9774 > /private/tmp/claude-501/s/799289212058/scratchpad/fp.log 2>&1; echo footprint $?; tail -8 /private/tmp/claude-501/s/799289212058/scratchpad/fp.log; kill $a $b
