import type { Config } from "tailwindcss";

const config: Config = {
   darkMode: 'class',
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      colors: {
        darkBlue: {
          50: '#e6f0ff',
          100: '#b3c6ff',
          200: '#809cff',
          300: '#4d73ff',
          400: '#2652ff',
          500: '#0039e6', // Cor base
          600: '#002bb4',
          700: '#001d82',
          800: '#001051',
          900: '#000620',
        },
      },
    },
  },
  plugins: [],
};
export default config;
