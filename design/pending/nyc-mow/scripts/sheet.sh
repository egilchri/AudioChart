# sheet.sh RUN DISTRICT OUT : contact sheet, 4 across, in stop order; prints the order
cd /private/tmp/claude-501/s/618649730987/scratchpad; L=$(mktemp); for f in mow/$1/$2_*.jpg; do echo "file '$PWD/$f'"; done > $L; n=$(wc -l < $L)
ffmpeg -loglevel error -y -f concat -safe 0 -i $L -vf "scale=520:312,tile=4x$(( (n+3)/4 )):padding=3" -frames:v 1 -q:v 4 mow/$3.jpg
python3 -c "import json,glob;R=json.load(open('nyroute.json'))['$2'];print('$2',[R[int(f[-7:-4])][0] for f in sorted(glob.glob('mow/$1/$2_*.jpg'))])"
