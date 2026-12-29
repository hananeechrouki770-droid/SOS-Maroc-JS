/*
 * Mode clair ou sombre. Le choix est gardé dans localStorage, comme la langue.
 * Ce fichier est chargé dans <head> : la bonne couleur est posée avant l'affichage de la page.
 * Les couleurs du mode sombre sont dans css/theme.css.
 */

/** Mode choisi : 'dark' ou 'light'. Première visite : clair. */
function theme() {
  return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
}

/** Applique le mode à toute la page, puis prévient les graphiques (interface/charts.js). */
function appliquerTheme() {
  const racine = document.documentElement;
  // Sans transition : toutes les couleurs changent en même temps.
  racine.classList.add('sans-transition');
  racine.dataset.theme = theme();
  // Lire une taille oblige le navigateur à appliquer les couleurs tout de suite.
  racine.getBoundingClientRect();
  racine.classList.remove('sans-transition');
  document.dispatchEvent(new Event('theme'));
}

/** Passe d'un mode à l'autre. */
function changerTheme() {
  localStorage.setItem('theme', theme() === 'dark' ? 'light' : 'dark');
  appliquerTheme();
}

appliquerTheme();

// Un seul écouteur pour tous les boutons qui changent le mode
document.addEventListener('click', (ev) => {
  if (ev.target.closest('[data-theme-bouton]')) changerTheme();
});

// Le mode a changé dans un autre onglet.
window.addEventListener('storage', (ev) => {
  if (ev.key === 'theme') appliquerTheme();
});

/* ====================================================================== */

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
