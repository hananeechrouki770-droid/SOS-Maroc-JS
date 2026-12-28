/* Menu mobile, menus déroulants et en-tête */
(function () {
  'use strict';

  const { $, $$ } = window.SOS;

  /* Menu mobile */
  // Barre latérale, fond sombre et bouton d'ouverture (absents du site public)
  const sidebar = $('#sidebar');
  const scrim = $('#scrim');
  const opener = $('#menu-open');

  // Ouvre ou ferme le menu, bloque le défilement derrière lui et déplace le focus du clavier.
  function setMenu(open) {
    sidebar.classList.toggle('is-open', open);
    scrim.classList.toggle('is-open', open);
    opener.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('#menu-close').focus({ preventScroll: true });
    else if (sidebar.contains(document.activeElement)) opener.focus();
  }

  if (sidebar && opener) {
    opener.addEventListener('click', () => setMenu(true));
    $('#menu-close').addEventListener('click', () => setMenu(false));
    scrim.addEventListener('click', () => setMenu(false));
    // Passage au grand écran : le menu du téléphone est refermé.
    window.matchMedia('(min-width: 1024px)').addEventListener('change', () => setMenu(false));
  }

  /* Panneaux déroulants (menu du site public) */
  const togglers = $$('[data-popover]');

  // Ferme tous les panneaux, sauf celui donné
  function closePopovers(except) {
    togglers.forEach((btn) => {
      if (btn === except) return;
      btn.setAttribute('aria-expanded', 'false');
      document.getElementById(btn.dataset.popover).classList.remove('is-open');
    });
  }

  togglers.forEach((btn) => {
    // Un clic ouvre le panneau, un second clic le ferme.
    btn.addEventListener('click', () => {
      closePopovers(btn);
      const open = document.getElementById(btn.dataset.popover).classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // Clic en dehors du panneau, ou sur un de ses liens : fermeture
  document.addEventListener('click', (e) => {
    if (
      !e.target.closest('[data-popover]') &&
      (!e.target.closest('.popover') || e.target.closest('.popover a'))
    )
      closePopovers();
  });

  // Touche Échap : ferme le panneau et le menu
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openBtn = togglers.find((b) => b.getAttribute('aria-expanded') === 'true');
    closePopovers();
    if (openBtn) openBtn.focus();
    if (sidebar && sidebar.classList.contains('is-open')) setMenu(false);
  });

  /* En-tête du site public */
  const siteNav = $('#site-nav');
  if (siteNav) {
    // Une ombre apparaît sous l'en-tête quand la page défile.
    const onScroll = () => siteNav.classList.toggle('shadow-lg', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
