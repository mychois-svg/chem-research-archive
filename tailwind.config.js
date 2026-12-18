/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F2F5FA',
          100: '#E2E9F4',
          200: '#C5D3E8',
          600: '#1D3E6E',
          700: '#163159',
          800: '#0F2544',
          900: '#0B1F3A',
          950: '#071426',
        },
      },
      fontFamily: {
        sans: ['"Pretendard Variable"', 'Pretendard', '"Noto Sans KR"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Cormorant Garamond"', '"Noto Serif KR"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
