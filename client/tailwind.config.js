export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4E9D0',
        'paper-light': '#FBF3E3',
        'paper-deep': '#E7D6B4',
        ink: '#3B2A1A',
        'ink-soft': '#6B5A45',
        leather: '#6B4423',
        'leather-deep': '#4A2E18',
        wax: '#8B2E2E',
        'wax-deep': '#6E2222',
        gold: '#B8923A',
        'gold-soft': '#D8BE7E',
        wood: '#2A1B12',
        'wood-deep': '#160D08',
      },
      fontFamily: {
        display: ['"IM Fell English"', 'Georgia', 'serif'],
        type: ['"Special Elite"', '"Courier New"', 'monospace'],
        body: ['"Crimson Text"', 'Georgia', 'serif'],
      },
      boxShadow: {
        book: '0 30px 80px rgba(22, 13, 8, 0.55)',
        paper: '0 18px 40px rgba(59, 42, 26, 0.18)',
        lift: '0 8px 20px rgba(59, 42, 26, 0.22)',
        press: 'inset 0 3px 6px rgba(59, 42, 26, 0.28)',
      },
      borderRadius: {
        paper: '2px',
        card: '4px',
      },
      maxWidth: {
        book: '1280px',
      },
      letterSpacing: {
        label: '0.18em',
      },
    },
  },
  plugins: [],
};
