#!/bin/sh
# One command: score -> self-contained HTML -> frames -> mastered MP4.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../repos/lemo-opuscar" && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the lemo-opuscar folder"; exit 1; }
# scores: main film, challenge scenes, then the master that follows src/edit.json
for m in mix lab_mix proto_mix master_mix; do "$LIB/.venv/bin/python" "$HERE/$m.py"; done
ffmpeg -y -loglevel error -i "$HERE/out/master_mix.wav" -af loudnorm=I=-16:TP=-1.5 -ar 44100 -b:a 160k "$HERE/out/master_score.mp3"
python3 "$HERE/build.py"
cd "$LIB"
node core/render/video.mjs "$HERE/dist" --fps 30 --workers 5 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/master_mix.wav" "$HERE/The-Ascent-2026.mp4" 30 1.5
node core/render/still.mjs "$HERE/dist" 317 --out "$HERE/out" && cp "$HERE/out/t_317.jpg" "$HERE/poster.jpg"
