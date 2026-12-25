#!/bin/zsh
# Watch app logic tests, in a plain JVM (no watch or emulator needed).
set -e
cd "$(dirname "$0")/../../.."
export JAVA_HOME="${JAVA_HOME:-/Applications/Android Studio.app/Contents/jbr/Contents/Home}"
OUT=$(mktemp -d); trap 'rm -rf "$OUT"' EXIT
S=wear/app/src/main/java/com/egilchri/audiochart/watch
"$JAVA_HOME/bin/javac" -d "$OUT" $S/{Route,Words,Callouts,ChartData,Lookout}.java design/watch/test/RouteTest.java
"$JAVA_HOME/bin/java" -cp "$OUT" com.egilchri.audiochart.watch.RouteTest
