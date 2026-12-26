#!/bin/bash
S=/private/tmp/claude-501/s/712512866041/scratchpad; cd $S/eye; nohup node rserve.mjs /Users/edgargilchrist/tools/AudioChart/.claude/worktrees/museum-galleries/www 8931 >/dev/null 2>&1 &
S=/private/tmp/claude-501/s/712512866041/scratchpad; cd $S/eye; bash restart.sh; cd $S/mow; node mow.mjs "$@"
