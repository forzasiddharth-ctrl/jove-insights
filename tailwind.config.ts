import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Deep ink/navy for primary text & headers
        ink: {
          DEFAULT: "#0B1733",
          900: "#0B1733",
          800: "#152544",
          700: "#243456",
          600: "#3a4a6b",
          500: "#5a6885",
          400: "#8a95ab",
        },
        // App canvas + surfaces
        canvas: "#F6F7F9",
        surface: "#FFFFFF",
        hairline: "#E7EAEF",
        // The single, controlled accent
        accent: {
          DEFAULT: "#4F46E5",
          soft: "#EEF0FF",
          softer: "#F6F7FE",
          hover: "#4338CA",
        },
        // Status semantics — used identically everywhere
        ok: { DEFAULT: "#15803D", soft: "#E8F5EC" },
        warn: { DEFAULT: "#B45309", soft: "#FBF1E3" },
        risk: { DEFAULT: "#B91C1C", soft: "#FBEAEA" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(11, 23, 51, 0.04), 0 1px 3px rgba(11, 23, 51, 0.06)",
        cardhover:
          "0 4px 12px rgba(11, 23, 51, 0.06), 0 2px 4px rgba(11, 23, 51, 0.05)",
        drawer: "-16px 0 40px rgba(11, 23, 51, 0.12)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(12px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out both",
        "slide-in": "slide-in 0.32s cubic-bezier(0.22, 1, 0.36, 1)",
        "toast-in": "toast-in 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
