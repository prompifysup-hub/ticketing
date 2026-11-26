/** @type {import('tailwindcss').Config} */
// Colours, radius, font and shadows come from CSS variables in src/theme.css.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
      },
      fontWeight: {
        heading: 'var(--heading-weight, 700)',
      },
      colors: {
        background: token('background'),
        foreground: token('foreground'),
        card: token('card'),
        muted: { DEFAULT: token('muted'), foreground: token('muted-foreground') },
        border: token('border'),
        input: token('input'),
        primary: { DEFAULT: token('primary'), foreground: token('primary-foreground') },
        secondary: { DEFAULT: token('secondary'), foreground: token('secondary-foreground') },
        accent: { DEFAULT: token('accent'), foreground: token('accent-foreground'), strong: token('accent-strong') },
        success: token('success'),
        warning: token('warning'),
        destructive: { DEFAULT: token('destructive'), foreground: token('destructive-foreground') },
      },
      borderRadius: {
        sm: 'calc(var(--radius) - 4px)',
        md: 'calc(var(--radius) - 2px)',
        lg: 'var(--radius)',
        xl: 'calc(var(--radius) + 4px)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        lg: 'var(--shadow-lg)',
      },
      borderWidth: {
        '1': '1px',
      },
    },
  },
  plugins: [],
};
