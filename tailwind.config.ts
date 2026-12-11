import type { Config } from "tailwindcss";

// Mesmos tokens usados na prévia visual (ver alexia-camara-preview.jsx)
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        surfaceAlt: "var(--primary)",
        ink: "var(--ink)",
        inkSoft: "var(--ink-soft)",
        inkFaint: "var(--ink-faint)",
        primary: {
          DEFAULT: "var(--primary)",
          dark: "var(--primary-dark)",
          soft: "var(--primary-soft)",
        },
        
        accent: {
          DEFAULT: "var(--accent)",
          soft: "var(--accent-soft)",
        },
        attention: {
          DEFAULT: "var(--attention)",
          soft: "var(--attention-soft)",
        },
        line: "var(--line)",
      },
      fontFamily: {
        display: ['"Nunito"', "sans-serif"],
        sans: ['"Nunito"', "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
