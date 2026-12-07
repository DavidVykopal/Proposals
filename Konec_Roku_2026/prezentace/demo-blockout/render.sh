#!/bin/bash
# Renders the grey-box blockout (6 s, 1280x720, 24 fps) to blockout.mp4 next to this script.
set -e
cd "$(dirname "$0")"
rm -rf blockout_frames
/Applications/Blender.app/Contents/MacOS/Blender -b -P blockout.py -- "$PWD/blockout" >/dev/null
ffmpeg -loglevel error -y -framerate 24 -i blockout_frames/f_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart blockout.mp4
rm -rf blockout_frames
echo "hotovo: $PWD/blockout.mp4"
