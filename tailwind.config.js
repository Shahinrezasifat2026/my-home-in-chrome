module.exports = {
  content: ['./src/**/*.{html,tsx,ts}', './public/*.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#8ECAE6',
          100: '#8ECAE6',
          200: '#8ECAE6',
          300: '#219EBC',
          400: '#219EBC',
          500: '#219EBC',
          600: '#023047',
          700: '#023047',
          800: '#023047',
          900: '#023047',
        },
        brand: {
          sky: '#8ECAE6',
          teal: '#219EBC',
          deep: '#023047',
          amber: '#FFB703',
          orange: '#FB8500',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"',
          '"SF Pro Text"', '"Segoe UI"', 'system-ui', 'sans-serif',
        ],
      },
      gridTemplateColumns: {
        '16': 'repeat(16, minmax(0, 1fr))',
      },
    },
  },
  plugins: [],
};
