/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc',
                    400: '#38bdf8', 500: '#0284c7', 600: '#0369a1', 700: '#075985',
                    800: '#0c4a6e', 900: '#082f49', 950: '#031825',
                },
                accent: { pink: '#e11d48', magenta: '#db2777', lightPink: '#fce7f3', gold: '#f59e0b' }
            },
            fontFamily: {
                sans: ['Inter', 'Outfit', 'sans-serif'],
                serif: ['Merriweather', 'serif'],
            }
        },
    },
    plugins: [],
}
