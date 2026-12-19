/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './node_modules/@shopify/polaris/build/esm/**/*.js',
  ],
  theme: {
    extend: {
      colors: {
        shopify: {
          primary: '#0066cc',
          success: '#388e3c',
          warning: '#ffa500',
          error: '#d32f2f',
          neutral: '#f5f5f5',
        },
      },
      spacing: {
        '128': '32rem',
        '144': '36rem',
      },
      fontSize: {
        'xs': ['12px', { lineHeight: '16px' }],
        'sm': ['14px', { lineHeight: '20px' }],
        'base': ['16px', { lineHeight: '24px' }],
        'lg': ['18px', { lineHeight: '28px' }],
        'xl': ['20px', { lineHeight: '28px' }],
        '2xl': ['24px', { lineHeight: '32px' }],
      },
    },
  },
  plugins: [],
};
