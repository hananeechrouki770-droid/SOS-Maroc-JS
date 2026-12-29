/* Couleurs et police utilisées par les classes Tailwind. */
tailwind.config = {
  theme: {
    extend: {
      // Police du site, puis noms des couleurs : bg-brand, text-navy, border-line…
      // var(--…) : la couleur vient de css/variables.css et change en mode sombre (css/theme.css).
      fontFamily: { sans: ['Manrope', 'system-ui', 'sans-serif'] },
      colors: {
        brand: {
          DEFAULT: '#168BD2',
          fresh: '#399FE0',
          sky: '#69B9EC',
          pastel: 'var(--pastel)',
          soft: 'var(--soft)',
          ink: '#168BD2'
        },
        navy: '#123F5F',
        mist: 'var(--mist)',
        muted: 'var(--muted)',
        line: 'var(--line)'
      }
    }
  }
};
