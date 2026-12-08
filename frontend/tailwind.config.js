/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { ink: '#07090D', panel: '#0F131A', 'panel-raised': '#151B24', brand: '#3B82F6' },
    fontFamily: { sans: ['Inter', 'Plus Jakarta Sans', 'ui-sans-serif', 'system-ui'], mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular'] },
  } },
  plugins: [],
}
