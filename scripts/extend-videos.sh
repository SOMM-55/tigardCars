#!/usr/bin/env bash
# Extends TIGARD banner videos into longer, seamless cinematic loops:
#   1. 0.75x slow-motion (luxury pacing)
#   2. ping-pong (forward + reverse) so the loop is frame-perfect seamless
#   3. re-encode H.264 CRF 27 with +faststart so browsers stream progressively
# Short clips get a double ping-pong so every video lands in the 35-45s range.
set -u
VID=/home/z/my-project/velox-motors/public/videos
TMP=/tmp/vidwork
mkdir -p "$TMP"

# process <input> <pattern: 2|4> <output>
process() {
  local input="$1" n="$2" output="$3"
  local filter
  if [ "$n" = "2" ]; then
    filter="[0:v]setpts=PTS/0.75,fps=25,format=yuv420p[slow];[slow]split=2[f][fin];[fin]reverse[rev];[f][rev]concat=n=2:v=1[a0]"
  else
    filter="[0:v]setpts=PTS/0.75,fps=25,format=yuv420p[slow];[slow]split=4[f1][f2][f3][f4];[f2]reverse[r2];[f4]reverse[r4];[f1][r2][f3][r4]concat=n=4:v=1[a0]"
  fi
  ffmpeg -y -hide_banner -loglevel error -i "$VID/$input" \
    -filter_complex "$filter" -map "[a0]" -an \
    -c:v libx264 -crf 27 -preset slow -movflags +faststart \
    "$TMP/$output" && echo "OK $output"
}

# Long clips: single ping-pong lands ~35-40s
process hero-spotlight.mp4 2 hero-spotlight.mp4 &
process garage.mp4        2 garage.mp4 &
wait
# Short clips: double ping-pong lands ~40s+
process highway-sunset.mp4 4 highway-sunset.mp4 &
process engine.mp4          4 engine.mp4 &
process night-city.mp4      4 night-city.mp4 &
wait

# Atomic swap only if every output exists and is non-trivial
ok=1
for f in hero-spotlight garage highway-sunset engine night-city; do
  if [ ! -s "$TMP/$f.mp4" ]; then echo "MISSING $f"; ok=0; fi
done
if [ "$ok" = "1" ]; then
  for f in hero-spotlight garage highway-sunset engine night-city; do
    mv "$TMP/$f.mp4" "$VID/$f.mp4"
  done
  echo "ALL VIDEOS REPLACED"
else
  echo "ABORT: originals kept"
fi
for f in "$VID"/*.mp4; do
  d=$(ffprobe -v quiet -show_entries format=duration -of csv=p=0 "$f")
  s=$(du -h "$f" | cut -f1)
  echo "$(basename $f): ${d}s  ${s}"
done
