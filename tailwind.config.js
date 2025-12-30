/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dragon-fire': '#FF6B35',
        'dragon-water': '#4ECDC4',
        'dragon-nature': '#95E1D3',
        'dragon-air': '#C7CEEA',
        'dragon-crystal': '#E8D5E8',
        'dragon-shadow': '#5E5E7E',
      },
    },
  },
  plugins: [],
}
