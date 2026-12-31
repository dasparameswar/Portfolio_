/** @type {import('tailwindcss').Config} */
// The design lives in src/styles; these names let a utility class use the same tokens.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        sheet: 'var(--sheet)',
        sky: 'var(--sky)',
        ink: 'var(--ink)',
        slate: 'var(--slate)',
        line: 'var(--line)',
        cobalt: 'var(--cobalt)',
      },
      fontFamily: {
        display: ['var(--display)'],
        text: ['var(--text)'],
      },
    },
  },
  plugins: [],
}
