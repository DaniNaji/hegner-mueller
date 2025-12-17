/** @type {import('tailwindcss').Config} */

import lineClamp from '@tailwindcss/line-clamp';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Add any theme extensions here
    },
  },
  plugins: [
    lineClamp,
    function({ addUtilities, addVariant }) {
      // Add standard appearance utilities
      addUtilities({
        '.appearance-none': {
          '-webkit-appearance': 'none',
          '-moz-appearance': 'none',
          'appearance': 'none',
        },
        '.appearance-auto': {
          '-webkit-appearance': 'auto',
          '-moz-appearance': 'auto',
          'appearance': 'auto',
        },
      });
      
      // Add vertical alignment utilities (without display block conflict)
      addUtilities({
        '.v-align-middle': {
          'vertical-align': 'middle',
        },
        '.v-align-top': {
          'vertical-align': 'top',
        },
        '.v-align-bottom': {
          'vertical-align': 'bottom',
        },
      });
    }
  ],
  corePlugins: {
    // Ensure core plugins are enabled
  },
}