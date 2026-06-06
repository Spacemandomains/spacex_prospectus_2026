import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        spacex: {
          black: '#0a0a0a',
          dark: '#111111',
          gray: '#1a1a1a',
          border: '#2a2a2a',
          accent: '#005288',
          blue: '#0070cc',
          light: '#e0e0e0',
        },
      },
    },
  },
  plugins: [],
};

export default config;
