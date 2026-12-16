#!/bin/bash
# Reinicia AeroSpace y restaura cada ventana a su workspace.
# ponytail: workaround — AeroSpace 0.22.1 no refresca la geometría del monitor al cambiar
# built-in <-> externo (clamshell), y las ventanas "ocultas" asoman. Borrar si un update lo corrige.
map=$(aerospace list-windows --all --format '%{window-id} %{workspace}')
focused=$(aerospace list-workspaces --focused)

osascript -e 'quit app "AeroSpace"'
while pgrep -xq AeroSpace; do sleep 0.2; done
open -a AeroSpace
until aerospace list-workspaces --focused >/dev/null 2>&1; do sleep 0.3; done
sleep 1  # deja que detecte las ventanas

while read -r id ws; do
  aerospace move-node-to-workspace --window-id "$id" "$ws" 2>/dev/null
done <<< "$map"
aerospace workspace "$focused"
