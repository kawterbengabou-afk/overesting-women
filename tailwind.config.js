/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Palette OVERESTING WOMEN
        cream: '#FAF6F5',       // Arrière-plan principal
        rose: {
          deep: '#B55D73',      // Couleur principale (Accent)
          hover: '#9A495D',     // Hover boutons
          pastel: '#EBD5DA',    // Couleur secondaire
          light: '#F5ECEE',     // Fonds subtils
        },
        lavender: '#EAE4F2',    // Touche lavande pour bordures
        charcoal: '#2D2427',    // Texte principal
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Poppins', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px rgba(181, 93, 115, 0.08)',
        card: '0 2px 16px rgba(45, 36, 39, 0.06)',
        btn: '0 4px 12px rgba(181, 93, 115, 0.25)',
      },
    },
  },
  plugins: [],
}
