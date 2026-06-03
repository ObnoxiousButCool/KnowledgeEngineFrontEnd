import forms from '@tailwindcss/forms'
import containerQueries from '@tailwindcss/container-queries'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "error": "#9f403d",
        "surface-container-low": "#f0f4f7",
        "on-secondary-fixed": "#324053",
        "tertiary-fixed-dim": "#cbc9e9",
        "on-tertiary-container": "#4a4a65",
        "on-tertiary": "#fbf7ff",
        "on-secondary-container": "#455367",
        "on-error-container": "#752121",
        "secondary": "#526074",
        "on-primary-container": "#4a479b",
        "on-primary": "#faf6ff",
        "tertiary-fixed": "#d9d7f8",
        "secondary-fixed-dim": "#c7d5ed",
        "primary-fixed": "#e2dfff",
        "secondary-container": "#d5e3fc",
        "surface-container-high": "#e1e9ee",
        "surface-container-lowest": "#ffffff",
        "on-error": "#fff7f6",
        "tertiary-container": "#d9d7f8",
        "surface-container-highest": "#d9e4ea",
        "inverse-surface": "#0b0f10",
        "on-secondary": "#f8f8ff",
        "on-secondary-fixed-variant": "#4e5c71",
        "primary": "#5654a8",
        "primary-container": "#e2dfff",
        "primary-dim": "#4a489b",
        "primary-fixed-dim": "#d2d0ff",
        "inverse-on-surface": "#9a9d9f",
        "surface-tint": "#5654a8",
        "secondary-dim": "#465468",
        "inverse-primary": "#a19ff9",
        "outline-variant": "#a9b4b9",
        "surface": "#f7f9fb",
        "on-background": "#2a3439",
        "background": "#f7f9fb",
        "secondary-fixed": "#d5e3fc",
        "surface-dim": "#cfdce3",
        "tertiary": "#5d5d78",
        "error-container": "#fe8983",
        "surface-container": "#e8eff3",
        "outline": "#717c82",
        "error-dim": "#4e0309",
        "tertiary-dim": "#51516c",
        "surface-variant": "#d9e4ea",
        "on-primary-fixed": "#373487",
        "on-surface": "#2a3439",
        "on-tertiary-fixed-variant": "#54546f",
        "surface-bright": "#f7f9fb",
        "on-surface-variant": "#566166",
        "on-tertiary-fixed": "#373851",
        "on-primary-fixed-variant": "#5352a5",
        
        // Aliases to appease any remaining old classes (optional, but keeping a few might help fallback before complete migration)
        "primary-blue": "#3b82b6",
        "primary-hover": "#2f6e9c",
      },
      fontFamily: {
        "headline": ["Inter"],
        "body": ["Inter"],
        "label": ["Inter"],
        "inter": ["Inter", "sans-serif"],
        "sans": ["Inter", "sans-serif"], // overriding defaulting sans to Inter
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      boxShadow: {
        'soft': '0 1px 3px rgba(0,0,0,0.08)',
        'card': '0 2px 8px rgba(0,0,0,0.05)',
        'dialog': '0 8px 30px rgba(0,0,0,0.2)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'pulse-dot': 'pulseDot 1.4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        pulseDot: { '0%,100%': { opacity: 0.3 }, '50%': { opacity: 1 } },
      },
    },
  },
  plugins: [
    forms,
    containerQueries
  ],
}
