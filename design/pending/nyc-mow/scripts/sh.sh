# sh.sh OUT views...  (reload, afternoon sun)
cd /private/tmp/claude-501/s/618649730987/scratchpad; RELOAD=1 Q='&clock=14:00' OUTDIR=$PWD/shots SETTLE=4000 perl -e 'alarm 100; exec @ARGV' node shot.mjs "$@"
