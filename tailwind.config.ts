import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        nb: {
          cream: "#faf6ef",
          paper: "#fffef9",
          dark: "#2a2118",
          brown: "#2a2118",
          secondary: "#6b5c4a",
          muted: "#9b8c7a",
          border: "#e8dfd0",
          rule: "#d4c9b8",
          coral: "#d95f3b",
          blue: "#3d6fa8",
          sage: "#5a8a5f",
          amber: "#e8c040",
          purple: "#8b6b9a",
          rose: "#d4788a",
          brain: "#f5c5a3",
          "brain-stroke": "#d4a87a",
          postit: "#fef3c7",
          panel: "rgba(255,254,249,0.92)",
        },
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        handwriting: ["Caveat", "cursive"],
        body: ["DM Sans", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      boxShadow: {
        "warm-sm": "0 2px 8px rgba(42,33,24,0.08)",
        "warm-md": "0 4px 20px rgba(42,33,24,0.12)",
        "warm-lg": "0 8px 40px rgba(42,33,24,0.16)",
        paper: "0 2px 12px rgba(42,33,24,0.10), 0 0 0 1px rgba(42,33,24,0.05)",
        postit: "3px 3px 0 rgba(42,33,24,0.12)",
        "postit-hover": "5px 5px 0 rgba(42,33,24,0.16)",
      },
      animation: {
        "float-gentle": "floatGentle 5s ease-in-out infinite",
        "float-slow": "floatGentle 8s ease-in-out infinite",
        "wiggle": "wiggle 0.6s ease-in-out",
        "pulse-warm": "pulseWarm 3s ease-in-out infinite",
        "fill-up": "fillUp 1.2s ease-out forwards",
        "bubble-rise": "bubbleRise 3s ease-in-out infinite",
        "shimmer-warm": "shimmerWarm 2s linear infinite",
        "drift-slow": "driftSlow 20s ease-in-out infinite",
      },
      keyframes: {
        floatGentle: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-3deg)" },
          "75%": { transform: "rotate(3deg)" },
        },
        pulseWarm: {
          "0%, 100%": { opacity: "0.7" },
          "50%": { opacity: "1" },
        },
        fillUp: {
          "0%": { transform: "scaleY(0)" },
          "100%": { transform: "scaleY(1)" },
        },
        bubbleRise: {
          "0%": { transform: "translateY(0) scale(1)", opacity: "0.6" },
          "100%": { transform: "translateY(-60px) scale(0.5)", opacity: "0" },
        },
        shimmerWarm: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        driftSlow: {
          "0%, 100%": { transform: "translateX(0) translateY(0)" },
          "33%": { transform: "translateX(10px) translateY(-6px)" },
          "66%": { transform: "translateX(-8px) translateY(4px)" },
        },
      },
      backgroundImage: {
        "gradient-warm": "linear-gradient(135deg, #faf6ef 0%, #f5ece0 100%)",
        "paper-lines":
          "repeating-linear-gradient(transparent, transparent 27px, #e8dfd0 28px)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      safelist: [
        "text-nb-coral",
        "text-nb-blue",
        "text-nb-sage",
        "text-nb-amber",
        "text-nb-purple",
        "text-nb-rose",
        "bg-nb-coral",
        "bg-nb-blue",
        "bg-nb-sage",
        "bg-nb-amber",
        "border-nb-coral",
        "border-nb-blue",
        "border-nb-sage",
        "border-nb-amber",
        "border-nb-rose",
        "border-nb-purple",
      ],
    },
  },
  plugins: [],
};

export default config;
