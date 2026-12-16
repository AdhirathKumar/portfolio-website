/** @type {import('tailwindcss').Config} */

// "Instrumented" palette: cool grey-white paper, near-black ink, one cobalt signal colour
// for links, focus and live data, and amber reserved for latency marks in traces.
const palette = {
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

  amber: "#b86e00", // latency marks only (graphics, not text)
  "amber-strong": "#8a5300", // amber text

  ok: "#1f7a4d",
  "ok-tint": "#dcefe4",

  // Dark surfaces (closing band, code)
  night: "#15171a",
  "night-soft": "#1e2126",
  "night-line": "#30353c",
  "night-text": "#e8ebe7",
  "night-muted": "#a3aab3",
  "night-signal": "#97a5ff",
  "night-amber": "#f0b45a",
  "night-ok": "#7fd1a4",
  "night-red": "#f28b82",

  error: "#b3261e",
  "error-tint": "#fbe9e7",
};

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: palette,
      fontFamily: {
        sans: ["'Mona Sans Variable'", "ui-sans-serif", "system-ui", "sans-serif"],
        // Headings used to be serif; they now use Mona Sans at a wider width (see .display, .heading).
        serif: ["'Mona Sans Variable'", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["'Martian Mono Variable'", "ui-monospace", "monospace"],
      },
      // Perfect-fourth scale (1.333) around an 17–18px body.
      fontSize: {
        display: ["clamp(2.75rem, 5.6vw + 0.6rem, 6rem)", { lineHeight: "0.94", letterSpacing: "-0.035em" }],
        "title-lg": ["clamp(2.25rem, 3.2vw + 1rem, 3.75rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
        title: ["clamp(1.65rem, 1.3vw + 1rem, 2.4rem)", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        lede: ["clamp(1.125rem, 0.4vw + 1rem, 1.3125rem)", { lineHeight: "1.55" }],
        data: ["0.75rem", { lineHeight: "1.1rem", letterSpacing: "0" }],
        eyebrow: ["0.875rem", { lineHeight: "1.25rem", fontWeight: "500" }],
      },
      maxWidth: {
        page: "1200px",
        prose: "65ch",
      },
      borderRadius: {
        DEFAULT: "6px",
      },
      boxShadow: {
        card: "none",
        lift: "0 1px 0 rgba(23, 25, 28, 0.04)",
        float: "0 24px 48px -20px rgba(23, 25, 28, 0.35), 0 2px 6px rgba(23, 25, 28, 0.08)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "route-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        blink: {
          "50%": { opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "route-in": "route-in 0.24s ease-out both",
        blink: "blink 1s step-end infinite",
      },
    },
  },
  plugins: [],
};
