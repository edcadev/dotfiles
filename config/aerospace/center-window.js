// Centra la ventana enfocada en el área visible de su monitor (AeroSpace no tiene comando "center").
ObjC.import('AppKit')
const se = Application('System Events')
const proc = se.processes.whose({ frontmost: true })[0]
const win = proc.windows[0]
const [x, y] = win.position()
const [w, h] = win.size()

// NSScreen usa origen abajo-izquierda; System Events, arriba-izquierda del monitor principal.
const screens = $.NSScreen.screens
const mainH = screens.objectAtIndex(0).frame.size.height
let vf = screens.objectAtIndex(0).visibleFrame
for (let i = 0; i < screens.count; i++) {
  const f = screens.objectAtIndex(i).frame
  const top = mainH - f.origin.y - f.size.height
  const cx = x + w / 2, cy = y + h / 2
  if (cx >= f.origin.x && cx < f.origin.x + f.size.width && cy >= top && cy < top + f.size.height) {
    vf = screens.objectAtIndex(i).visibleFrame
    break
  }
}
const vTop = mainH - vf.origin.y - vf.size.height
win.position = [Math.round(vf.origin.x + (vf.size.width - w) / 2), Math.round(vTop + (vf.size.height - h) / 2)]
