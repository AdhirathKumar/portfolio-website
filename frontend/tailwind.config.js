/** @type {import('tailwindcss').Config} */

import plugin from "tailwindcss/plugin";
import { dark, light, onNight } from "./palette.js";

const channels = (hex) => hex.match(/[0-9a-f]{2}/gi).map((c) => parseInt(c, 16)).join(" ");

const variables = (theme) =>
  Object.fromEntries(Object.entries(theme).map(([name, hex]) => [`--c-${name}`, channels(hex)]));

const palette = {
  ...Object.fromEntries(Object.keys(light).map((name) => [name, `rgb(var(--c-${name}) / <alpha-value>)`])),
  ...onNight,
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
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ":root": { "color-scheme": "light", ...variables(light) },
        ":root.dark": { "color-scheme": "dark", ...variables(dark) },
      });
    }),
  ],
};
