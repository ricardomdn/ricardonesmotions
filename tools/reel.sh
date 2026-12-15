#!/bin/sh
# Builds media/showreel.mp4: power highlights, most important project first. Safe to rerun.
SRC=/d/Downloads/modeladormine/exports
OUT="$(dirname "$0")/../media"
TMP="$OUT/_reel"; mkdir -p "$TMP"
n=0
cut() { # source start duration
  n=$((n+1))
  ffmpeg -v error -y -ss "$2" -t "$3" -i "$SRC/$1" -an \
    -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=30,setsar=1" \
    -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p "$TMP/$(printf %02d $n).mp4"
}
I=iron_armor/preview_iron_armor.mp4
G=godzilla_kong/previews/godzilla_kong_final_poderes.mp4
T=time_control/preview/cadres_time_control_preview_v2.mp4
H=elemental_hydra/videos/hydra_poderes.mp4
C=millionaire_cars/previews/anim/preview_poderes.mp4
cut $I 104 4; cut $I 70 4; cut $I 75 5; cut $I 80 4; cut $I 90 4
cut $G 40 6;  cut $G 56 4; cut $G 72 4; cut $G 103 6
cut $T 24 5;  cut $T 12 4; cut $T 61 5
cut $H 33 6;  cut $H 20 4
cut $C 64 7
for f in "$TMP"/*.mp4; do echo "file '$(basename "$f")'"; done > "$TMP/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -c copy -movflags +faststart "$OUT/showreel.mp4"
ffmpeg -v error -y -ss 1.5 -i "$OUT/showreel.mp4" -frames:v 1 -q:v 4 "$OUT/showreel.jpg"
rm -r "$TMP"; du -h "$OUT/showreel.mp4"
