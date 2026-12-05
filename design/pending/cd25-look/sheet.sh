#!/bin/bash
# sheet.sh DIR: a 2x3 contact sheet (DIR/sheet.png) of the six main views
cd "$1" || exit 1
ffmpeg -loglevel error -y -i profile.png -i under.png -i abeam.png -i close.png -i bow3q-sails.png -i stern3q.png \
  -filter_complex "[0]scale=640:400[a];[1]scale=640:400[b];[2]scale=640:400[c];[3]scale=640:400[d];[4]scale=640:400[e];[5]scale=640:400[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|640_0|0_400|640_400|0_800|640_800" sheet.png
