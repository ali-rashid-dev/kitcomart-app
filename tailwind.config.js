/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: '#F7F3EC',
        ink: '#322D27',
        terracotta: '#C96F4B',
        olive: '#59634A',
        'surface-light': '#FFFCF7',
        'border-light': '#EAE1D4',
        'muted-light': '#817669',
        'muted-bg-light': '#F0E8DC',
        'cream-dark': '#1D1915',
        'ink-dark': '#F7F2EA',
        'terracotta-dark': '#E17C4E',
        'olive-dark': '#355747',
        'surface-dark': '#28221D',
        'border-dark': '#40372E',
        'muted-dark': '#B9AA98',
        'muted-bg-dark': '#302921',
      },
      fontFamily: {
        sans: ['Manrope'],
        'sans-medium': ['ManropeMedium'],
        'sans-semibold': ['ManropeSemiBold'],
        'sans-bold': ['ManropeBold'],
        display: ['Fraunces'],
        'display-semibold': ['FrauncesSemiBold'],
      },
    },
  },
  plugins: [],
};
