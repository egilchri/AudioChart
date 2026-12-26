f=$1; B=https://egilchri.github.io/AudioChart; l=$(shasum < $f)
for u in $B/${f#www/} $B/$f; do [ "$(curl -s --compressed "$u?x=$$" | shasum)" = "$l" ] && { echo "MATCH $u"; exit; }; done; echo "DIFF $f"
