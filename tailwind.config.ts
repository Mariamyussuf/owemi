import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'green-900': '#0A2E1A',
        'green-600': '#1A7A46',
        'green-500': '#22A05A',
        'green-400': '#34C96E',
        'green-100': '#D4F5E3',
        'green-50': '#F0FDF4',
        'amber': '#F59E0B',
        'amber-light': '#FEF3C7',
        'red': '#DC2626',
        'red-light': '#FEE2E2',
        'surface': '#F7FAF8',
        'gray-100': '#F3F4F6',
        'gray-400': '#9CA3AF',
        'gray-600': '#4B5563',
        'gray-700': '#374151',
      },
      fontFamily: {
        sans: ['Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
