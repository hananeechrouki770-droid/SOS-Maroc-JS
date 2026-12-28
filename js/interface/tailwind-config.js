/* Couleurs et police utilisées par les classes Tailwind. */
tailwind.config = {
  theme: {
    extend: {
      // Police du site, puis noms des couleurs : bg-brand, text-navy, border-line…
      fontFamily: { sans: ['Manrope', 'system-ui', 'sans-serif'] },
      colors: {
        brand: {
          DEFAULT: '#168BD2',
          fresh: '#399FE0',
          sky: '#69B9EC',
          pastel: '#A8D8F5',
          soft: '#D9EEFC',
          ink: '#168BD2'
        },
        navy: '#123F5F',
        mist: '#F3FAFE',
        muted: '#3F6480',
        line: '#D9EEFC'
      }
    }
  }
};
