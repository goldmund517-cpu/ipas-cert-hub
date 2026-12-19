/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        monster: {
          navy: '#0F2342',
          navyLight: '#1B3664',
          cyan: '#1EC8F3',
          cyanSoft: '#E6F9FE',
          cream: '#FAF7F0',
          coral: '#F27D68',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans TC"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
