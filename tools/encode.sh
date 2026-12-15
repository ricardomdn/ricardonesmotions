#!/bin/sh
# Re-encodes the source previews into light web copies (720p H.264 + poster). Safe to rerun.
SRC=/d/Downloads/modeladormine
OUT="$(dirname "$0")/../media"
enc() { # slug source [start-seconds] [duration]; optional VF=crop filter before scaling
  [ -f "$OUT/$1.mp4" ] && return
  ffmpeg -v error -y -ss "${3:-0}" ${4:+-t $4} -i "$SRC/$2" -vf "${VF:+$VF,}scale=-2:'min(720,ih)'" -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$OUT/$1.mp4" &&
  ffmpeg -v error -y -ss "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$1.mp4" | awk '{print $1*0.3}')" -i "$OUT/$1.mp4" -frames:v 1 -q:v 4 "$OUT/$1.jpg" && echo "ok $1"
}
enc showreel exports/previews_mods/preview_portfolio.mp4 4.9
enc cat-hat exports/gatola_cartola/previewanimacoes.mp4
enc house-head exports/house_head/house_head_familia_animacoes.mp4
enc zombie-friends referencias/zombie_friends/revisao/preview_animada_todos_nomes.mp4
enc millionaire-cars exports/millionaire_cars/previews/anim/preview_poderes.mp4 3.1
enc elemental-hydra exports/elemental_hydra/videos/hydra_poderes.mp4 4
enc omnitrix exports/omnitrix_upgrade/previews/jogo/preview_jogo_real.mp4
enc realistic-body exports/cadres_realistic/preview_jogo_pocao.mp4
enc realistic-car "exports/millionaire_cars/previews/anim/preview carro feio.mp4"
enc pokemon exports/pokemon_realista/previews/anim/todos_pokemon_movimentos.mp4
enc godzilla-kong exports/godzilla_kong/previews/godzilla_kong_final_poderes.mp4 3.1
enc giant-toilet exports/privada_gigante/preview_descarga.mp4
enc time-control exports/time_control/preview/cadres_time_control_preview_v2.mp4
enc chunk-wars exports/chunk_wars/preview_chunk_wars.mp4
enc iron-man exports/iron_armor/preview_iron_armor.mp4 5
[ -f "$OUT/eevee-realistic.jpg" ] || ffmpeg -v error -y -i "$SRC/exports/pokemon_realista/previews/eevee_frente_costas.png" -q:v 3 "$OUT/eevee-realistic.jpg"
VF="crop=iw*0.84:ih*0.84:iw*0.08:ih*0.15" enc cadres-realistic-model exports/cadres_realistic/preview_animacoes.mp4 0 14
[ -f "$OUT/pikachu-hyper.jpg" ] || ffmpeg -v error -y -i "$SRC/exports/pokemon_realista/previews/pikachu_hyper_close.png" -vf scale=720:-2 -q:v 3 "$OUT/pikachu-hyper.jpg"
cp -n "$SRC/exports/previews_mods/skins_realista.png" "$OUT/realistic-skins.png"
du -sh "$OUT"
