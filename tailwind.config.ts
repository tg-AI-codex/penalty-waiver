import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1.5rem',
        md: '2.5rem',
        lg: '4rem',
      },
      screens: {
        '2xl': '1280px',
      },
    },
    extend: {
      colors: {
        ink: {
          DEFAULT: 'oklch(18% 0 0)',
          50: 'oklch(96% 0.004 250)',
          100: 'oklch(92% 0.006 250)',
          200: 'oklch(84% 0.008 250)',
          300: 'oklch(72% 0.01 250)',
          400: 'oklch(56% 0.012 250)',
          500: 'oklch(40% 0.015 250)',
          600: 'oklch(30% 0.02 250)',
          700: 'oklch(24% 0.025 250)',
          800: 'oklch(18% 0.03 250)',
          900: 'oklch(14% 0.03 250)',
        },
        cream: {
          DEFAULT: 'oklch(98% 0.005 85)',
          50: 'oklch(99% 0.003 85)',
          100: 'oklch(98% 0.005 85)',
          200: 'oklch(95% 0.008 85)',
          300: 'oklch(92% 0.012 85)',
        },
        gold: {
          DEFAULT: 'oklch(58% 0.12 75)',
          50: 'oklch(96% 0.02 75)',
          100: 'oklch(92% 0.04 75)',
          200: 'oklch(84% 0.08 75)',
          500: 'oklch(58% 0.12 75)',
          600: 'oklch(48% 0.1 75)',
          700: 'oklch(38% 0.08 75)',
        },
        success: 'oklch(54% 0.1 150)',
        warning: 'oklch(62% 0.15 75)',
        danger: 'oklch(52% 0.18 25)',
        surface: {
          DEFAULT: 'oklch(98% 0.005 85)',
          elevated: 'oklch(100% 0 0)',
          sunken: 'oklch(95% 0.008 85)',
        },
        border: {
          DEFAULT: 'oklch(88% 0.008 250)',
          strong: 'oklch(78% 0.01 250)',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Source Serif 4', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        'serif-sc': ['var(--font-serif-sc)', 'Noto Serif SC', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontSize: {
        'display-2xl': ['clamp(2.75rem, 1rem + 4vw, 4.75rem)', { lineHeight: '1.05', letterSpacing: '-0.025em' }],
        'display-xl': ['clamp(2.25rem, 1rem + 3vw, 4rem)', { lineHeight: '1.08', letterSpacing: '-0.02em' }],
        'display-lg': ['clamp(2rem, 1rem + 2vw, 3.25rem)', { lineHeight: '1.1', letterSpacing: '-0.015em' }],
        'display-md': ['clamp(1.5rem, 1rem + 1.25vw, 2.25rem)', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
      },
      spacing: {
        section: 'clamp(4rem, 3rem + 5vw, 9rem)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out-quad': 'cubic-bezier(0.45, 0, 0.55, 1)',
      },
      transitionDuration: {
        250: '250ms',
        400: '400ms',
        600: '600ms',
      },
      keyframes: {
        'fade-rise': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-rise': 'fade-rise 600ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fade-in 400ms ease-out both',
      },
    },
  },
  plugins: [require('tailwindcss-animate'), require('@tailwindcss/typography')],
};

export default config;
