import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "SF Pro Text",
          "Inter",
          "Helvetica Neue",
          "Arial",
          "sans-serif"
        ],
        mono: ["SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"]
      },
      colors: {
        surface: {
          950: "#050505",
          900: "#0a0a0a",
          850: "#101010",
          800: "#161616",
          700: "#232323"
        },
        calm: {
          blue: "#8fb7ff",
          green: "#9bd8b4",
          amber: "#e2be7d",
          purple: "#b7a5ff"
        }
      },
      boxShadow: {
        soft: "0 24px 80px rgba(0, 0, 0, 0.46)",
        glow: "0 0 0 1px rgba(255,255,255,0.08), 0 24px 80px rgba(0,0,0,0.44)"
      }
    }
  },
  plugins: []
};

export default config;
