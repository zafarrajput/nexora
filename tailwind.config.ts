import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#0a0a0f',
        surface: '#111118',
        surface2: '#16161f',
        line: '#23232f',
        foreground: '#f4f4f6',
        muted: '#9a9aad',
        accent: '#7c5cff',
        accent2: '#00d4ff',
        success: '#34d399',
        danger: '#f87171',
        warning: '#fbbf24',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(124,92,255,.35)',
      },
    },
  },
  plugins: [],
};
export default config;
