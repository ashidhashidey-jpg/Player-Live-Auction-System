/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Page background & surfaces
        bg: {
          DEFAULT: '#FAF7FF',
          dark: '#161320',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#1F1B2E',
        },
        // Brand / role accents
        primary: {
          50: '#F4F1FE',
          100: '#E9E3FD',
          200: '#D3C7FB',
          300: '#B6A3F7',
          400: '#9B84F1',
          500: '#7C6AE6',
          600: '#6552CC',
          700: '#5140A8',
          800: '#3E3184',
          900: '#2D2461',
        },
        pink: {
          50: '#FDF1F8',
          100: '#FCE3F1',
          200: '#FBC7E3',
          300: '#F79FCD',
          400: '#F472B6',
          500: '#EC4E9C',
          600: '#D62E80',
        },
        mint: {
          50: '#ECFDF7',
          100: '#D2FAEB',
          200: '#A6F4D6',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#1FAE7E',
          600: '#158A64',
        },
        amber: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#E5A710',
        },
        ink: {
          DEFAULT: '#2D2A45',
          soft: '#6B6483',
          faint: '#9791AC',
        },
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        soft: '0 2px 10px -2px rgba(124, 106, 230, 0.12), 0 8px 24px -8px rgba(124, 106, 230, 0.10)',
        card: '0 1px 3px rgba(45, 42, 69, 0.06), 0 6px 18px -6px rgba(45, 42, 69, 0.08)',
        glow: '0 0 0 4px rgba(124, 106, 230, 0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.5, transform: 'scale(1.3)' },
        },
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        tickUp: {
          '0%': { transform: 'translateY(4px)', opacity: 0.4 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        confettiFall: {
          '0%': { transform: 'translateY(-10px) rotate(0deg)', opacity: 1 },
          '100%': { transform: 'translateY(240px) rotate(360deg)', opacity: 0 },
        },
      },
      animation: {
        pulseDot: 'pulseDot 1.6s ease-in-out infinite',
        fadeUp: 'fadeUp 0.4s ease-out',
        tickUp: 'tickUp 0.25s ease-out',
        confettiFall: 'confettiFall 1.4s ease-in forwards',
      },
    },
  },
  plugins: [],
};
