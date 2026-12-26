cd /private/tmp/claude-501/s/190133706550/scratchpad
nohup python3 serve.py /Users/edgargilchrist/tools/AudioChart/.claude/worktrees/boston-218568 8871 >/dev/null 2>&1 & echo server $! > pids
nohup "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --use-angle=metal --enable-gpu --disable-renderer-backgrounding --remote-debugging-port=9771 --user-data-dir=$PWD/prof about:blank >/dev/null 2>&1 & echo chrome $! >> pids; sleep 4
