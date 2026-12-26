# the full flight in turns of under 10 minutes, a pause after each so another city can go
cd /private/tmp/claude-501/s/618649730987/scratchpad
rm -f mow/after/nyc-{midtown,lower-manhattan,chelsea-village,upper-west-side}_*.jpg
for D in "nyc-midtown nyc-lower-manhattan" "nyc-chelsea-village nyc-upper-west-side"; do bash nymow.sh after $D; sleep 45; done; ls mow/after | wc -l
