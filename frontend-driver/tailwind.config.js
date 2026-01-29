/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                // Primary palette - Government Blue
                primary: {
                    50: '#eff6ff',
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                    950: '#172554',
                },
                // Government branding colors
                govt: {
                    'blue': '#1e3a5f',
                    'blue-light': '#2d5a87',
                    'blue-dark': '#152a45',
                    'gold': '#c4a747',
                    'gold-light': '#d4b85a',
                },
                // Semantic colors for bus status
                bus: {
                    available: '#22c55e',
                    moderate: '#f59e0b',
                    full: '#ef4444',
                },
                // Driver app accent
                driver: {
                    primary: '#059669',
                    secondary: '#10b981',
                    dark: '#047857',
                    accent: '#a7f3d0',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
            },
            boxShadow: {
                soft: '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
                elevated:
                    '0 10px 40px -10px rgba(0, 0, 0, 0.1), 0 2px 10px -2px rgba(0, 0, 0, 0.04)',
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
        },
    },
    plugins: [],
};
