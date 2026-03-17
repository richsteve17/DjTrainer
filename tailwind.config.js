/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dj: {
          bg: '#0a0a0f',
          surface: '#12121a',
          card: '#1a1a26',
          border: '#2a2a3d',
          accent: '#7c3aed',
          accentHover: '#6d28d9',
          neon: '#a855f7',
          green: '#10b981',
          yellow: '#f59e0b',
          red: '#ef4444',
          blue: '#3b82f6',
          text: '#e2e8f0',
          muted: '#94a3b8',
        }
      },
      animation: {
        spin_slow: 'spin 3s linear infinite',
        pulse_neon: 'pulse_neon 2s ease-in-out infinite',
        waveform: 'waveform 1.2s ease-in-out infinite',
      },
      keyframes: {
        pulse_neon: {
          '0%, 100%': { boxShadow: '0 0 5px #a855f7, 0 0 10px #a855f7' },
          '50%': { boxShadow: '0 0 20px #a855f7, 0 0 40px #a855f7' },
        },
        waveform: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        }
      }
    },
  },
  plugins: [],
}
