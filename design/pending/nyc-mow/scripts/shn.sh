# sh.sh OUT views...  (reload, afternoon sun)
cd /private/tmp/claude-501/s/618649730987/scratchpad; RELOAD=1 Q='&clock=22:30' OUTDIR=$PWD/shots SETTLE=2000 perl -e 'alarm 75; exec @ARGV' node shot.mjs "$@"
