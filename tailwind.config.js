/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#10221b",
          soft: "#1c3329",
        },
        leaf: {
          50: "#eefbf3",
          100: "#d6f5e1",
          200: "#afe9c6",
          300: "#79d6a3",
          400: "#42bd7c",
          500: "#1ea25f",
          600: "#13824b",
          700: "#11683e",
          800: "#115234",
          900: "#0f442d",
        },
        sand: "#f6f4ed",
        clay: "#e7e2d4",
        amber: {
          DEFAULT: "#e8a13c",
        },
      },
      fontFamily: {
        display: ['"Fraunces"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        mono: ['"Spline Sans Mono"', "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,34,27,0.04), 0 8px 24px -12px rgba(16,34,27,0.12)",
        lift: "0 20px 50px -20px rgba(16,34,27,0.25)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
