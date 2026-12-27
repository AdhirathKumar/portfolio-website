// "Instrumented" palette: cool grey-white paper, near-black ink, one cobalt signal colour for
// links, focus and live data, and amber reserved for latency marks in traces.
//
// Each colour is a CSS variable (--c-paper, --c-ink…) with a value per theme, so components use
// the same class in both. tailwind.config.js writes the variables; the `dark` class on <html>
// picks the theme (see src/lib/theme.js).

export const light = {
  paper: "#eff1ee", // page background
  panel: "#f8f9f7", // raised surfaces (prompt, forms, chat)
  well: "#e4e7e3", // inset or muted fills
  line: "#d3d7d1",
  "line-strong": "#b7bdb6",

  ink: "#17191c",
  "ink-soft": "#383d44",
  "ink-muted": "#525962", // ≥ 4.5:1 on paper, panel and well
  "ink-faint": "#8b929a", // decorative only — fails AA for body text

  signal: "#2e46f5", // links, focus, live data; ≥ 4.5:1 on paper
  "signal-strong": "#1f33d6",
  "signal-deep": "#1a2bb8",
  "signal-tint": "#e0e5ff",
  "on-signal": "#ffffff", // text on a signal fill

  amber: "#b86e00", // latency marks only (graphics, not text)
  "amber-strong": "#8a5300", // amber text

  ok: "#1f7a4d",
  "ok-tint": "#dcefe4",
  slate: "#3d5a80", // MarkdownConvert's illustration

  error: "#b3261e",
  "error-tint": "#fbe9e7",

  // Surfaces that are dark in both themes (closing band, code)
  night: "#15171a",
};

export const dark = {
  paper: "#121417",
  panel: "#1a1d21",
  well: "#23272c",
  line: "#2d3238",
  "line-strong": "#48505a",

  ink: "#e8ebe7",
  "ink-soft": "#c6cbc9",
  "ink-muted": "#a3aab3",
  "ink-faint": "#6b737d",

  signal: "#97a5ff",
  "signal-strong": "#b3bdff",
  "signal-deep": "#c6cdff",
  "signal-tint": "#262d57",
  "on-signal": "#121417",

  amber: "#f0b45a",
  "amber-strong": "#f0b45a",

  ok: "#7fd1a4",
  "ok-tint": "#1b3829",
  slate: "#9db7d9",

  error: "#f28b82",
  "error-tint": "#3f2321",

  night: "#0b0c0e", // recedes behind the page instead of standing out from it
};

// The same in both themes, because they only appear on `night`
export const onNight = {
  "night-soft": "#1e2126",
  "night-line": "#30353c",
  "night-text": "#e8ebe7",
  "night-muted": "#a3aab3",
  "night-signal": "#97a5ff",
  "night-amber": "#f0b45a",
  "night-ok": "#7fd1a4",
  "night-red": "#f28b82",
};
