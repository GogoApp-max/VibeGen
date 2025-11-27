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
          blue: "#4A90E2", //"#4A90E2"    "#87CEEB"
          orange: "#FFB347",
        },
      },
    },
  },
  plugins: [],
};
