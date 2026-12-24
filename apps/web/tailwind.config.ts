import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1200px" },
    },
    extend: {
      colors: {
        // shadcn semantic tokens mapped to Vansh editorial palette
        border: "#DDC1B3",
        input: "#DDC1B3",
        ring: "#903F00",
        background: "#FFF8F5",
        foreground: "#1F1B17",
        primary: {
          DEFAULT: "#903F00",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#9B4427",
          foreground: "#FFFFFF",
        },
        destructive: {
          DEFAULT: "#B91C1C",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#F6ECE6",
          foreground: "#564338",
        },
        accent: {
          DEFAULT: "#FCF2EB",
          foreground: "#1F1B17",
        },
        popover: {
          DEFAULT: "#FFF8F5",
          foreground: "#1F1B17",
        },
        card: {
          DEFAULT: "#FCF2EB",
          foreground: "#1F1B17",
        },

        // Editorial explicit tokens
        "light-primary": "#903F00",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#B45309",
        "light-on-primary-container": "#FFF1EB",
        "light-secondary": "#9B4427",
        "light-on-secondary": "#FFFFFF",
        "light-secondary-container": "#FE906D",
        "light-on-secondary-container": "#75280D",
        "light-tertiary": "#4A5B47",
        "light-on-tertiary": "#FFFFFF",
        "light-tertiary-container": "#62745F",
        "light-on-tertiary-container": "#E6F9DF",
        "light-error": "#B91C1C",
        "light-on-error": "#FFFFFF",
        "light-error-container": "#FFDAD6",
        "light-on-error-container": "#93000B",
        "light-background": "#FFF8F5",
        "light-on-background": "#1F1B17",
        "light-surface": "#FFF8F5",
        "light-surface-dim": "#E2D8D2",
        "light-surface-bright": "#FFF8F5",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#FCF2EB",
        "light-surface-container": "#F6ECE6",
        "light-surface-container-high": "#F0E6E0",
        "light-surface-container-highest": "#EAE1DA",
        "light-on-surface": "#1F1B17",
        "light-surface-variant": "#FADDCE",
        "light-on-surface-variant": "#564338",
        "light-outline": "#897267",
        "light-outline-variant": "#DDC1B3",
        "light-inverse-surface": "#342F2B",
        "light-inverse-on-surface": "#F9EFE8",
        "light-inverse-primary": "#FFB68E",
      },
      borderRadius: {
        none: "0px",
        sm: "0px",
        DEFAULT: "0px",
        md: "0px",
        lg: "0px",
        xl: "0px",
        "2xl": "0px",
        full: "0px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "48px",
        "page-margin": "24px",
      },
      fontFamily: {
        display: ['"Bodoni Moda"', "serif"],
        headline: ['"Bodoni Moda"', "serif"],
        title: ['"Crimson Pro"', "serif"],
        body: ['"Crimson Pro"', "serif"],
        label: ['"Crimson Pro"', "serif"],
        mono: ['"Spline Sans Mono"', "monospace"],
      },
      fontSize: {
        "display-lg": [
          "52px",
          { lineHeight: "58px", letterSpacing: "-0.5px", fontWeight: "500" },
        ],
        "display-lg-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "-0.25px", fontWeight: "500" },
        ],
        "headline-lg": [
          "36px",
          { lineHeight: "44px", letterSpacing: "-0.25px", fontWeight: "500" },
        ],
        "headline-lg-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "0px", fontWeight: "500" },
        ],
        "headline-md": [
          "26px",
          { lineHeight: "32px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-lg": [
          "22px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-md": [
          "18px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "19px",
          { lineHeight: "29px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "1.5px", fontWeight: "600" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "1.8px", fontWeight: "600" },
        ],
        "mono-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.4px", fontWeight: "400" },
        ],
      },
      transitionDuration: {
        "state-change": "120ms",
        "surface-enter": "220ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
