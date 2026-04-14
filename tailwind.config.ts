import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        neon: '#C9F540',
        lavender: {
          DEFAULT: '#FAF4FF',
          dim: '#F5EEFF',
        },
        primary: {
          dark: '#0F0F0F',
          DEFAULT: '#0F0F0F',
        },
        surface: {
          DEFAULT: '#FAF4FF',
          white: '#FFFFFF',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config;
