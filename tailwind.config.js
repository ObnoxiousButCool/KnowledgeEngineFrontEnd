/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Deep navy base — authoritative, institutional
        bg:       '#0d1117',
        surface:  '#161b22',
        elevated: '#1c2230',
        border:   '#2a3244',
        // Accent — muted gold/amber for law/authority feel
        accent:   '#c9a84c',
        'accent-dim': '#8a6f32',
        // Text hierarchy
        primary:  '#e6eaf3',
        secondary:'#8b96a8',
        muted:    '#4a5568',
        // Status
        success:  '#2ea043',
        danger:   '#cf222e',
        warning:  '#9a6700',
      },
      fontFamily: {
        // Playfair Display for headings — traditional legal gravitas
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        // Source Sans 3 for body — clean and readable
        sans:    ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // JetBrains Mono for code/technical content
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        'inset-border': 'inset 0 0 0 1px rgba(201,168,76,0.15)',
        'gold-glow': '0 0 20px rgba(201,168,76,0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'pulse-dot': 'pulseDot 1.4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:   { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:  { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        pulseDot: { '0%,100%': { opacity: 0.3 }, '50%': { opacity: 1 } },
      },
    },
  },
  plugins: [],
}
