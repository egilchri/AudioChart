# big.sh DISTRICT : sheets of 42 (6 x 7), numbered by the file order
cd /private/tmp/claude-501/s/618649730987/scratchpad; d=$1; L=($(ls $PWD/mow/after/nyc-${d}_*.jpg)); n=${#L[@]}; k=0
for ((i=0;i<n;i+=42)); do f=$(mktemp); for x in "${L[@]:i:42}"; do echo "file '$x'"; done > $f; ffmpeg -loglevel error -y -f concat -safe 0 -i $f -vf "scale=330:198,tile=6x7:padding=2" -frames:v 1 -q:v 4 mow/A_${d}_$k.jpg; k=$((k+1)); done
