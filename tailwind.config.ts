import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1C2120",
        paper: "#FBF7F1",
        cream: "#F4ECE1",
        terra: {
          DEFAULT: "#C2563B",
          dark: "#A8472F",
          light: "#E4A18E",
          wash: "#F6E7DF",
        },
        sage: {
          DEFAULT: "#2E3A31",
          light: "#41514456",
        },
        muted: "#6B6760",
        line: "#E5DACB",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      maxWidth: {
        prose: "68ch",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "count-pop": {
          "0%": { transform: "scale(0.96)" },
          "60%": { transform: "scale(1.02)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
        "count-pop": "count-pop 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
