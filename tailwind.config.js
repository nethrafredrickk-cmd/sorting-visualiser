export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        neon: '0 0 40px rgba(56, 189, 248, 0.22)',
        glass: '0 20px 70px rgba(10, 14, 35, 0.35)',
      },
      animation: {
        pulseGlow: 'pulseGlow 2.8s ease-in-out infinite',
        drift: 'drift 25s linear infinite',
        surge: 'surge 0.55s ease-out',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 18px rgba(56, 189, 248, 0.16)' },
          '50%': { boxShadow: '0 0 30px rgba(56, 189, 248, 0.28)' },
        },
        drift: {
          '0%': { transform: 'translate3d(0,0,0)' },
          '100%': { transform: 'translate3d(-18rem,0,0)' },
        },
        surge: {
          '0%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-6px) scale(1.02)' },
          '100%': { transform: 'translateY(0) scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
