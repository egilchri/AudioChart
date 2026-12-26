# spots.sh PREFIX [views...] : a short turn at fixed stops
cd /private/tmp/claude-501/s/618649730987/scratchpad; p=$1; shift; [ $# = 0 ] && set -- uws:40.7866:-73.9745:150:300:68 harlem:40.8062:-73.9470:150:210:68 les:40.7205:-73.9880:130:30:70 mid:40.7560:-73.9790:300:30:65 les2:40.7225:-73.9860:60:120:80
for i in $(seq 330); do if bash heavy.sh start > h2.log; then trap 'bash heavy.sh stop' EXIT; node spot.mjs $p "$@"; exit; fi; sleep 10; done; echo no turn
