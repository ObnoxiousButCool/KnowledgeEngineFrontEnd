/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Technossus Digital Solutions Studio UI palette
        bg: '#ffffff',    // White content area
        surface: '#ffffff',
        elevated: '#f8f9fa',
        border: '#e0e0e0',    // Light grey for flat dividers
        sidebar: '#1e2d4a',    // Deep navy sidebar
        'sidebar-text': '#cdd8e8',    // Muted cool-grey
        header: '#4a5e7a',    // Steel-blue table headers
        // Brand/Action
        accent: '#3a8fd1',    // Action icons
        'accent-dim': '#e8f4fd',
        // Text
        primary: '#333333',
        secondary: '#555555',
        muted: '#757575',
        // Status
        success: '#4caf7d',    // Green export icons
        danger: '#dc3545',
        warning: '#ffc107',
      },
      fontFamily: {
        display: ['Roboto', 'sans-serif'],
        sans: ['Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        'inset-border': 'none',
        'soft-glow': 'none',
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
  plugins: [],
}
