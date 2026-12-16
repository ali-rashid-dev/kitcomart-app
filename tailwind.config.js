/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background) / <alpha-value>)',
        foreground: 'hsl(var(--foreground) / <alpha-value>)',
        card: {
          DEFAULT: 'hsl(var(--card) / <alpha-value>)',
          foreground: 'hsl(var(--card-foreground) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover) / <alpha-value>)',
          foreground: 'hsl(var(--popover-foreground) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary) / <alpha-value>)',
          foreground: 'hsl(var(--secondary-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted) / <alpha-value>)',
          foreground: 'hsl(var(--muted-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent) / <alpha-value>)',
          foreground: 'hsl(var(--accent-foreground) / <alpha-value>)',
        },
        destructive: 'hsl(var(--destructive) / <alpha-value>)',
        border: 'hsl(var(--border) / <alpha-value>)',
        input: 'hsl(var(--input) / <alpha-value>)',
        ring: 'hsl(var(--ring) / <alpha-value>)',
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
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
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
  plugins: [require('tailwindcss-animate')],
};
