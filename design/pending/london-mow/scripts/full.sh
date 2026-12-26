#!/bin/bash
# every named street, in batches of under ten minutes, the turn given back between them
S=/private/tmp/claude-501/s/712512866041/scratchpad; export GAP=650 SCALE=0.4 LIMIT=590000
for J in "westminster city pimlico kennington" "chelsea kensington hammersmith" "fulham wandsworth kew" "rotherhithe wapping canary-wharf greenwich" "lewisham charlton royal-docks"; do
  bash $S/heavy.sh 1500 bash $S/mow/mow.sh full 1 $J; sleep 25; done
ls $S/mow/shots/full_* | wc -l
