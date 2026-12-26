#!/bin/zsh
# heavy.sh what cmd... : waits (up to 9 min) for a quiet Mac and the shared lock, runs it, always lets go
what=$1; shift
for i in {1..340}; do l=$(sysctl -n vm.loadavg | awk '{print int($2)}'); w=$(sysctl -n vm.swapusage | awk '{print int($6)}')
 if [ $l -lt 8 -a $w -lt 12000 ] && mkdir /private/tmp/birdseye-heavy.lock 2>/dev/null; then got=1; break; fi; sleep 5; done
[ -z "$got" ] && { echo "BUSY load $l swap $w"; cat /private/tmp/birdseye-heavy.lock/* 2>/dev/null; exit 4; }
echo "San Francisco $(date +%H:%M) $what" > /private/tmp/birdseye-heavy.lock/who; trap 'rm -rf /private/tmp/birdseye-heavy.lock' EXIT INT TERM
echo "started $(date +%H:%M:%S)"; "$@"; echo "exit $? $(date +%H:%M:%S)"
