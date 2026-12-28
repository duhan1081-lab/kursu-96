/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17130f',
        coal: '#0f0c0a',
        paper: '#f2e6cd',
        paperdim: '#e2d2b3',
        newsprint: '#e9dfc9',
        brick: '#bf2f24',
        brickdark: '#7f1d17',
        mustard: '#d6a23d',
        gold: '#edc15a',
        teal: '#1c6463',
        navylane: '#1a2942',
        plum: '#55284f',
        studio: '#18202b',
        onair: '#e23c2f',
        sage: '#4f7d4a',
        sky: '#3d7ea6',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        crt: ['"VT323"', 'monospace'],
        elite: ['"Special Elite"', 'cursive'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        news: ['"Barlow Condensed"', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'sans-serif'],
      },
      boxShadow: {
        pixel: '4px 4px 0 0 #17130f',
        pixelSm: '2px 2px 0 0 #17130f',
        pixelLight: '4px 4px 0 0 rgba(242,230,205,0.16)',
        inset: 'inset 0 0 0 2px #17130f',
        bulb: '0 0 22px rgba(237,193,90,0.45)',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        bubbleIn: {
          '0%': { opacity: '0', transform: 'translateY(10px) scale(0.94)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        cardIn: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        sceneIn: {
          '0%': { opacity: '0', transform: 'scale(1.015)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.25' },
        },
        stampIn: {
          '0%': { opacity: '0', transform: 'scale(1.6) rotate(-12deg)' },
          '70%': { opacity: '1', transform: 'scale(0.94) rotate(-4deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-3deg)' },
        },
        flicker: {
          '0%, 100%': { opacity: '0.08' },
          '50%': { opacity: '0.13' },
        },
      },
      animation: {
        ticker: 'ticker 32s linear infinite',
        'ticker-slow': 'ticker 48s linear infinite',
        bubbleIn: 'bubbleIn 240ms steps(4, end) both',
        cardIn: 'cardIn 260ms ease-out both',
        sceneIn: 'sceneIn 360ms ease-out both',
        blink: 'blink 1.1s steps(2, end) infinite',
        stampIn: 'stampIn 420ms cubic-bezier(.2,.8,.2,1) both',
        flicker: 'flicker 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
