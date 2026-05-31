/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Cairo", "Tajawal", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          DEFAULT: "#6b21a8",
          dark: "#581c87",
          light: "#f5f3fb",
        },
      },
    },
  },
  plugins: [],
};
