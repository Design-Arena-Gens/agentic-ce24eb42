import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f2f8ff",
          100: "#e6f1ff",
          200: "#cce3ff",
          300: "#99c7ff",
          400: "#66abff",
          500: "#338fff",
          600: "#0073ff",
          700: "#005bcc",
          800: "#004399",
          900: "#002c66"
        }
      }
    },
  },
  plugins: [],
};

export default config;
