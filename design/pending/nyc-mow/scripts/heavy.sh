# heavy.sh start|stop : the machine-wide turn, server and test browser
S=/private/tmp/claude-501/s/618649730987/scratchpad; L=/private/tmp/birdseye-heavy.lock; W=/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks; cd $S
if [ "$1" = start ]; then
  load=$(sysctl -n vm.loadavg | awk '{print int($2)}'); swap=$(sysctl -n vm.swapusage | sed 's/.*used = \([0-9]*\).*/\1/'); echo "load $load swap ${swap}M"
  if [ $load -ge 8 ] || [ $swap -ge 12000 ]; then echo WAIT; exit 1; fi
  mkdir $L 2>/dev/null || { echo "TAKEN: $(cat $L/* 2>/dev/null)"; exit 1; }; echo "New York $(date)" > $L/owner
  [ "$2" = lockonly ] && exit 0
  nohup node serve95.mjs $W/www 8795 > s95.log 2>&1 & echo $! > s95.pid
  nohup "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-port=9591 --user-data-dir=$S/chrome --window-size=1500,900 --autoplay-policy=no-user-gesture-required about:blank > c1.log 2>&1 & echo $! > c1.pid
  for i in $(seq 60); do curl -s localhost:9591/json 2>/dev/null | grep -q '"page"' && break; sleep 0.5; done; echo READY
else [ -f c1.pid ] && kill $(cat c1.pid) $(cat s95.pid) 2>/dev/null; rm -f c1.pid s95.pid; grep -q "New York" $L/owner 2>/dev/null && rm -r $L; echo RELEASED; fi
