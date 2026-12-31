#!/bin/sh
# Renders every picture of the walk, one Blender at a time. Finished pictures are kept, so it can be stopped and
# started again.   BLENDER=/d/blender.exe sh render.sh
cd "$(dirname "$0")" || exit 1
for pass in first second; do
  for shape in wide tall; do
    [ "$shape" = wide ] && px=1792 || px=864
    for world in arrive dusk hall gate; do
      "${BLENDER:-blender}" -b -noaudio --python-exit-code 1 -P film.py -- $px 64 $world $shape $pass || exit 1
    done
  done
done
