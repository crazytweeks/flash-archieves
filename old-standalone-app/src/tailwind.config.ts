type Config = import('tailwindcss').Config;

const config: Config = {
  content: ['./components/**/*.{js,ts,jsx,tsx,mdx}', './app/**/*.{js,ts,jsx,tsx,mdx}'],

  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      maxWidth: {
        container: '1200px',
      },
    },
  },
  darkMode: 'class',
  plugins: [],
};

export default config;
