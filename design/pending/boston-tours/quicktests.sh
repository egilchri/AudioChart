cd /Users/edgargilchrist/tools/AudioChart/.claude/worktrees/boston-218568; S=/private/tmp/claude-501/s/190133706550/scratchpad; mkdir -p $S/syn
for f in www/js/*.js; do cp $f $S/syn/$(basename $f .js).mjs; done; for f in $S/syn/*.mjs; do node --check $f >/dev/null 2>&1 || echo BAD $f; done; echo syntax done
for t in test_parser.js test_query.js test_birdseye_static.js test_tube.js test_air_desk.mjs test_ship_feed.mjs; do p=$(git ls-files | grep "\(^\|/\)$t$" | head -1); node $p > $S/$t.log 2>&1; echo $t $?; done
