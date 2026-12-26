#!/bin/bash
# run.sh SCRIPT.mjs ARGS: serve, open my browser, run one script
S=/private/tmp/claude-501/s/712512866041/scratchpad; cd $S/eye; nohup node rserve.mjs ${ROOT:-/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/museum-galleries/www} 8931 >/dev/null 2>&1 &
S=/private/tmp/claude-501/s/712512866041/scratchpad; cd $S/eye; bash restart.sh; cd $S/mow; node "$@"
