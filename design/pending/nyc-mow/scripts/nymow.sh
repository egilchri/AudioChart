# nymow.sh OUT district... : one batch (under 10 min) when the turn is free
cd /private/tmp/claude-501/s/618649730987/scratchpad; for i in $(seq 330); do if bash heavy.sh start > h2.log; then trap 'bash heavy.sh stop' EXIT; node nymow.mjs "$@"; node mem.mjs; uptime; exit; fi; sleep 10; done; echo "no turn"; tail -1 h2.log
