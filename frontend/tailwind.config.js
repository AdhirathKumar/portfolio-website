/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm paper surfaces
        ivory: "#faf9f5",
        cream: "#f0eee6",
        oat: "#e8e6dc",
        line: "#e3dfd4",
        "line-strong": "#d1ccbf",

        // Text
        ink: "#141413",
        "ink-soft": "#3d3d3a",
        "ink-muted": "#5e5d59", // ≥ 4.5:1 on ivory and cream
        "ink-faint": "#87867f", // decorative only — fails AA for body text

        // Accent (clay). `clay` is decorative; `clay-strong` is safe for text and button fills.
        clay: "#d97757",
        "clay-strong": "#b4532f",
        "clay-deep": "#a8492a",
        "clay-tint": "#f5e4da",

        // Secondary accents
        olive: "#5d7040",
        "olive-tint": "#e6ead9",
        sky: "#3f6e9c",
        "sky-tint": "#e1eaf2",

        // Dark surfaces (footer band)
        night: "#1f1e1d",
        "night-soft": "#2b2a27",
        "night-line": "#3d3b37",
        "night-text": "#f0eee6",
        "night-muted": "#b0aea5",
        "night-clay": "#e8a283",
        "night-olive": "#a3b87f",
        "night-sky": "#8fb6dd",
        "night-amber": "#e6c068",
        "night-red": "#f28b82",

        error: "#b3261e",
        "error-tint": "#fbe9e7",
      },
      fontFamily: {
        sans: ["Geist", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Newsreader", "ui-serif", "Georgia", "serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      fontSize: {
        display: ["clamp(2.75rem, 4.5vw + 1rem, 4.75rem)", { lineHeight: "1.04", letterSpacing: "-0.025em" }],
        "title-lg": ["clamp(2.25rem, 3vw + 1rem, 3.5rem)", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        title: ["clamp(1.75rem, 1.5vw + 1rem, 2.5rem)", { lineHeight: "1.15", letterSpacing: "-0.015em" }],
        eyebrow: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.08em", fontWeight: "500" }],
      },
      maxWidth: {
        page: "1160px",
        prose: "65ch",
      },
      boxShadow: {
        card: "0 1px 2px rgba(20, 20, 19, 0.04), 0 1px 1px rgba(20, 20, 19, 0.02)",
        lift: "0 12px 32px -12px rgba(20, 20, 19, 0.18), 0 2px 6px rgba(20, 20, 19, 0.04)",
        float: "0 24px 64px -16px rgba(20, 20, 19, 0.28), 0 4px 12px rgba(20, 20, 19, 0.06)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "chatbot-glow": {
          "0%": { boxShadow: "0 0 0 0 rgba(217, 119, 87, 0.55)" },
          "70%": { boxShadow: "0 0 0 18px rgba(217, 119, 87, 0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(217, 119, 87, 0)" },
        },
        blink: {
          "50%": { opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both",
        "chatbot-glow": "chatbot-glow 1.5s ease-out infinite",
        blink: "blink 1s step-end infinite",
      },
    },
  },
  plugins: [],
};
