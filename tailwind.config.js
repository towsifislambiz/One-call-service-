/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#0284C7',
          darkBlue: '#0369A1',
          navy: '#0F172A',
          charcoal: '#1E293B',
          green: '#10B981',
          lightGreen: '#34D399',
          mint: '#D1FAE5',
          ice: '#F0F9FF',
          surface: '#F8FAFC',
        }
      },
      fontFamily: {
        sans: ['"Hind Siliguri"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'brand': '0 4px 20px -2px rgba(2, 132, 199, 0.15)',
        'card': '0 2px 10px rgba(15, 23, 42, 0.05)',
        'elevated': '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)',
      }
    },
  },
  plugins: [],
}
