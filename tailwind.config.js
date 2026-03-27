/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        tab: {
          active: "#4A90E2",
          inactive: "#AAAAAA",
          background: "#F7F7F7",
        },
        primary: {
          blue: "#87CEEB",
          classicBlue: "#4A90E2",
          orange: "#FFB347",
        },
        dategen: {
          pink: "#FCE3EC",
          bg: "#F8F6F7",
          dark: "#1A1A2E",
        },
      },
    },
  },
  plugins: [],
};
