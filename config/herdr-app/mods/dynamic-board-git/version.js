// The upstream Git Graph release this fork started from, and comparing versions
// (graph.js asks whether Herdr zooms lists). This fork has no update check: it's
// updated with herdr-dynamic-board.
export const VERSION = "0.3.3";

// a > b for tags like v1.2.3.
export function newer(a, b) {
  const parts = (v) => String(v).replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0);
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}
