/* Outils partagés par les autres scripts. */
// SOS regroupe les outils des scripts du dossier interface.
window.SOS = {
  // t('Annuler') : le texte dans la langue choisie, ou le texte français s'il n'est pas traduit
  t: (text) => DICTIONNAIRES[lang()].js[text] || text,
  // $('.x') : premier élément trouvé, ou null
  $: (sel, root = document) => root.querySelector(sel),
  // $$('.x') : tous les éléments trouvés, dans un tableau
  $$: (sel, root = document) => Array.from(root.querySelectorAll(sel))
};

/* Remplace les balises <i data-lucide="…"> par des icônes SVG. */
if (window.lucide) window.lucide.createIcons();
