import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pizarra: '#0f172a',
        tinta: '#1e293b',
        acento: '#2563eb',
      },
    },
  },
  plugins: [],
};

export default config;
