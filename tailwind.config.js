/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Digital Solutions Studio - Knowledge Engine UI palette
        primary: {
          blue: '#3b82b6',
          hover: '#2f6e9c',
        },
        sidebar: {
          blue: '#23395d',
          hover: 'rgba(255,255,255,0.08)',
          active: 'rgba(255,255,255,0.15)',
        },
        background: '#f5f7fb',
        card: '#ffffff',
        surface: '#fafbfc',
        text: {
          primary: '#2b2b2b',
          secondary: '#6b7280',
        },
        border: '#e5e7eb',
        // Action colors
        accent: '#3b82b6',
        success: '#10b981',
        warning: '#f59e0b',    // Pause action
        danger: '#ef4444',      // Delete action
        muted: '#9ca3af',
        bg: '#f9fafb',
      },
      fontFamily: {
        sans: ['"Open Sans"', 'sans-serif'],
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
  plugins: [],
}
