#!/bin/bash
# Equivalente a space.sh de yabai.sh, para AeroSpace: solo el número del workspace.
# Se muestran el activo (resaltado en rojo) y los que tienen ventanas.

focused=$(aerospace list-workspaces --focused)
occupied=$(aerospace list-windows --all --format '%{workspace}')

args=()
for sid in 1 2 3 4 5 6 7 8 9 W M O; do
  if [ "$sid" = "$focused" ]; then
    args+=(--set space.$sid drawing=on icon.highlight=true label.drawing=off)
  elif grep -qx "$sid" <<< "$occupied"; then
    args+=(--set space.$sid drawing=on icon.highlight=false label.drawing=off)
  else
    args+=(--set space.$sid drawing=off icon.highlight=false)
  fi
done

sketchybar --animate tanh 20 "${args[@]}"
