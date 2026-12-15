/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        obsidian: '#09090B',
        editorial: '#FAFAFB',
      },
      boxShadow: {
        'editorial-sm':
          '0 1px 2px 0 rgba(9, 9, 11, 0.04), 0 1px 3px 0 rgba(9, 9, 11, 0.03)',
        'editorial-md':
          '0 4px 12px -2px rgba(9, 9, 11, 0.05), 0 2px 6px -1px rgba(9, 9, 11, 0.03), 0 0 0 1px rgba(9, 9, 11, 0.03)',
        'editorial-lg':
          '0 20px 40px -12px rgba(9, 9, 11, 0.08), 0 8px 16px -6px rgba(9, 9, 11, 0.04)',
        'glass-dark':
          '0 16px 40px -12px rgba(0, 0, 0, 0.65), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
        'nav-pill-dark':
          '0 16px 36px -10px rgba(0, 0, 0, 0.7), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)',
        'nav-pill-light':
          '0 12px 32px -8px rgba(9, 9, 11, 0.08), 0 2px 6px -1px rgba(9, 9, 11, 0.04)',
      },
      keyframes: {
        'scan-line': {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '15%': { opacity: '1' },
          '85%': { opacity: '1' },
          '100%': { transform: 'translateY(380%)', opacity: '0' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-120%) skewX(-18deg)' },
          '100%': { transform: 'translateX(220%) skewX(-18deg)' },
        },
      },
      animation: {
        'scan-line': 'scan-line 1.9s cubic-bezier(0.4, 0, 0.2, 1) infinite',
        shimmer: 'shimmer 1.15s ease-in-out',
      },
    },
  },
  plugins: [],
};
