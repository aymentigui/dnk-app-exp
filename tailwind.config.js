/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: [
    "./App.tsx",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#03904C",
      },
      fontFamily: {
        tajawal: ["Tajawal-Regular"],
        "tajawal-bold": ["Tajawal-Bold"],
        "tajawal-light": ["Tajawal-Light"],
      },
    },
  },
  plugins: [],
};
