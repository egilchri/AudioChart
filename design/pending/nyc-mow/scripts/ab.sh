cd /private/tmp/claude-501/s/618649730987/scratchpad; bash heavy.sh start || exit 1
trap 'kill $(cat s96.pid) 2>/dev/null; rm -f s96.pid; bash heavy.sh stop' EXIT
node serve95.mjs $PWD/pre/www 8796 > s96.log 2>&1 & echo $! > s96.pid; sleep 1
node ab.mjs merged 8795 bk-bed-stuy:449 nj-fort-lee:584; node ab.mjs pre 8796 bk-bed-stuy:449 nj-fort-lee:584; uptime
