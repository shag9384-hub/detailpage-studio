/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  corePlugins: {
    // 상세페이지 미리보기 안쪽 타이포그래피를 건드리지 않도록 preflight 는 끈다
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        ink: '#101418',
        sub: '#5b6472',
        line: '#e6e8ec',
        brand: '#2f6b57',
        tint: '#f4f7f4',
      },
      fontFamily: {
        sans: ['Pretendard', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,20,24,.05), 0 10px 30px -18px rgba(16,20,24,.28)',
      },
    },
  },
  plugins: [],
};
