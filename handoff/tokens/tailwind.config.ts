import type { Config } from "tailwindcss";

// Unwind theme. Pair with tokens/globals.css.
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: "#090B0E", sunken: "#0C0F13" },
        surface: { DEFAULT: "#11151A", raised: "#191F26" },
        line: { DEFAULT: "#1F252D", strong: "#262D36", muted: "#1B2028" },
        skeleton: "#1A1F26",
        fg: { DEFAULT: "#F5F7FA", soft: "#C4CAD3", muted: "#A9B1BC", subtle: "#929BA8", faint: "#5B636E" },
        accent: { DEFAULT: "#B5FF63", hover: "#C9FF8A", tint: "#141A10" },
        warning: { DEFAULT: "#FFB547", tint: "#211C10", chip: "#2A2111" },
        critical: { DEFAULT: "#FF626D", soft: "#FF9AA1", tint: "#1B1214", line: "#5A2328" },
        info: { DEFAULT: "#958CFF", tint: "#17152A", line: "#3A3566" },
        chartMarket: "#7D8590",
        paper: { DEFAULT: "#EEEBE3", ink: "#15171A", soft: "#55595F", rule: "#9A9A94" },
      },
      fontFamily: {
        sans: ["Geist", "Inter", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "IBM Plex Mono", "monospace"],
      },
      borderRadius: { card: "22px", control: "12px", chip: "10px" },
      maxWidth: { page: "1240px" },
      fontSize: {
        display: ["clamp(42px, 6vw, 80px)", { lineHeight: "0.98", letterSpacing: "-0.04em", fontWeight: "600" }],
        h2: ["clamp(32px, 4.2vw, 54px)", { lineHeight: "1.04", letterSpacing: "-0.035em", fontWeight: "600" }],
        title: ["clamp(28px, 3.4vw, 42px)", { lineHeight: "1.05", letterSpacing: "-0.03em", fontWeight: "600" }],
        hero: ["clamp(46px, 7vw, 84px)", { lineHeight: "1", letterSpacing: "-0.05em", fontWeight: "500" }],
      },
      screens: { mobile: { max: "720px" } },
    },
  },
} satisfies Config;
