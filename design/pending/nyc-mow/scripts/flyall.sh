# the full flight in turns of under 10 minutes, a pause after each so another city can go
cd /private/tmp/claude-501/s/618649730987/scratchpad
for D in "nyc-midtown nyc-lower-manhattan" "nyc-soho-les nyc-chelsea-village" "nyc-upper-west-side nyc-upper-east-side" "nyc-harlem" "nyc-washington-heights"; do bash nymow.sh after $D; sleep 45; done; ls mow/after | wc -l
