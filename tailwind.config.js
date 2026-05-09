/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Modo claro: cremas Notion
        crema: {
          base: '#fbfaf7',
          surface: '#ffffff',
          surface2: '#f7f5f0',
          border: '#ebe7df',
          border2: '#d9d4c8'
        },
        // Modo oscuro: navy GitHub Pro
        nocturno: {
          base: '#0f1419',
          surface: '#161b22',
          surface2: '#1c232c',
          border: '#2a3038',
          border2: '#3a414a'
        },
        // Accent navy (Stripe-like)
        navy: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e3a8a',
          900: '#1e293b'
        },
        // Texto
        tinta: {
          fuerte: '#1f2937',
          medio: '#5e5852',
          tenue: '#8b8580'
        },
        tintaOsc: {
          fuerte: '#e6e8eb',
          medio: '#a8b0ba',
          tenue: '#6e7681'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace']
      },
      animation: {
        'aparicion': 'aparicion 0.4s ease-out',
        'pulso-suave': 'pulsoSuave 2s ease-in-out infinite'
      },
      keyframes: {
        aparicion: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        pulsoSuave: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' }
        }
      }
    }
  },
  plugins: []
}
