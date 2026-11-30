// quota: Claude Code / Codex usage limits as a Herdr window.
// Docked as a right sidebar (mod.json place: right).
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { exec, home, theme, props, closeOverlay, checking } from "herdr";

// ponytail: reuses quota.py's tested data layer instead of porting the fetchers to JS.
const QUOTA = () => `${home()}/Development/Personal/quota/quota.py`;
// Logo colors: Anthropic terracotta, OpenAI green.
const BRAND = { Claude: "#D97757", Codex: "#10A37F" };

function dur(s) {
  s = Math.floor(s);
  if (s <= 0) return "now";
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
}

const stop = (_e, cx) => cx.stop_propagation(); // keep button presses from dragging the window

const REFRESH_MIN = 5; // ponytail: usage query interval in minutes (was 2)


export default class Quota extends View {
  init(_props, cx) {
    this.data = null;
    this.error = null;
    this.at = 0;
    this.loading = false;
    this.ticks = 0;
    if (checking()) return;
    this.refresh(cx);
    // Countdowns redraw every minute; data refreshes every REFRESH_MIN minutes (Claude's endpoint rate-limits).
    cx.timer.every(60_000, (cx) => (++this.ticks % REFRESH_MIN === 0 ? this.refresh(cx) : cx.notify()));
  }

  refresh(cx) {
    if (this.loading) return;
    this.loading = true;
    cx.notify();
    cx.spawn(async (cx) => {
      try {
        const r = await exec(QUOTA(), ["--json"], { timeout: 45_000 });
        if (r.code !== 0) throw new Error(r.stderr.trim().split("\n").pop() || `exit ${r.code}`);
        this.data = JSON.parse(r.stdout);
        this.error = null;
        this.at = Date.now();
      } catch (e) {
        this.error = String(e?.message ?? e);
      }
      this.loading = false;
      cx.notify();
    });
  }

  windowRow(w, brand, t, now) {
    const u = Math.max(0, Math.min(100, w.used));
    const sev = u < 60 ? t.ansi2 : u < 85 ? t.ansi3 : t.ansi1;
    const left = w.resets_at ? w.resets_at - now / 1000 : null;
    // Pace: share of the window already elapsed minus share used.
    const diff = left != null && w.length ? Math.max(0, Math.min(100, 100 * (1 - left / w.length))) - u : null;
    // Stacked rows so it fits a narrow sidebar: label + %, full-width bar, reset + pace.
    const bar = Math.max(60, (this.width ?? 300) - 28);
    return v_flex().gap(4)
      .child(h_flex().justify_between()
        .child(div().text_color(brand).child(w.label))
        .child(div().text_color(sev).font_semibold().child(`${Math.round(u)}%`)))
      .child(div().w(bar).h(6).rounded(3).bg(t.raised)
        .child(div().h(6).w((bar * u) / 100).rounded(3).bg(sev)))
      .child(h_flex().justify_between().text_size(11.5)
        .child(div().text_color(t.dim).child(left == null ? "" : `resets in ${dur(left)}`))
        .when(diff != null, (el) => el.child(div().text_color(diff >= 0 ? t.ansi2 : t.ansi3)
          .child(`${diff >= 0 ? "reserve" : "deficit"} ${Math.abs(Math.round(diff))}%`))));
  }

  provider(p, t, now) {
    const brand = BRAND[p.name] ?? t.accent;
    return v_flex().gap(6)
      .child(h_flex().gap(8).items_center()
        .child(div().font_semibold().text_color(brand).child(p.name))
        .when(Boolean(p.plan), (el) => el.child(div().text_color(t.dim).child(p.plan))))
      .when(Boolean(p.error), (el) => el.child(div().text_color(t.ansi1)
        .child(`! ${p.error}${p.windows?.length ? " (last data)" : ""}`)))
      .children((p.windows ?? []).map((w) => this.windowRow(w, brand, t, now)))
      .children((p.extra ?? []).map((e) => div().text_color(t.dim).child(e)));
  }

  render() {
    const t = theme();
    const now = Date.now();
    const overlay = props()?.overlay;
    const status = this.loading ? "updating…" : this.at ? (now - this.at < 60_000 ? "updated just now" : `updated ${dur((now - this.at) / 1000)} ago`) : "";
    return v_flex().id("root").size_full().p(14).gap(16).text_size(12.5).text_color(t.foreground)
      .on_size_change((size, cx) => { this.width = size.width; cx.notify(); })
      .child(h_flex().gap(10).items_center()
        .child(div().font_semibold().child("AI usage"))
        .child(div().text_color(t.dim).child(status))
        .child(div().flex_1())
        .child(div().id("quota-refresh").px(6).rounded(4).text_color(t.muted).hover((s) => s.bg(t.hover))
          .on_mouse_down("left", stop).on_click((_e, cx) => this.refresh(cx)).child("↻"))
        .when(Boolean(overlay), (el) => el.child(div().id("quota-close").px(6).rounded(4).text_color(t.muted)
          .hover((s) => s.bg(t.hover)).on_mouse_down("left", stop).on_click(() => closeOverlay(overlay)).child("×"))))
      .when(Boolean(this.error), (el) => el.child(div().text_color(t.ansi1).child(`! ${this.error}`)))
      .when(!this.data && !this.error, (el) => el.child(div().text_color(t.dim).child("loading…")))
      .children((this.data ?? []).map((p) => this.provider(p, t, now)));
  }
}
