cd /private/tmp/claude-501/s/618649730987/scratchpad; for i in $(seq 330); do if bash heavy.sh start > h2.log; then trap 'bash heavy.sh stop' EXIT; node parts.mjs; exit; fi; sleep 10; done
