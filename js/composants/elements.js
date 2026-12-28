/* Petits éléments : icônes, étiquettes, avatars, liens en forme de bouton. */

const STATUTS = {
  en_attente: ['wait', 'clock', 'En attente'],
  actif: ['ok', 'circle-check', 'Actif'],
  accepte: ['ok', 'circle-check', 'Accepté'],
  refuse: ['off', 'circle-x', 'Refusé']
};

/** Icône Lucide : la balise est remplacée par un dessin SVG dans interface/utils.js. */
function ic(name, classes = '') {
  return `<i data-lucide="${name}" class="${classes}" aria-hidden="true"></i>`;
}

/** Étiquette d'un statut : En attente, Actif, Accepté ou Refusé. */
function badge(status) {
  const [color, icon, text] = STATUTS[status];
  return `<span class="badge badge--${color}">${ic(icon)}${text}</span>`;
}

/** Icône placée dans une petite maison, comme le toit du logo. */
function house(icon, color = BLEU) {
  return `<span class="house" style="--c:${color}">${ic(icon)}</span>`;
}

/** Rond avec les initiales du nom. La couleur dépend du nom, donc elle reste la même partout. */
function avatar(name, size = 'w-11 h-11 text-sm') {
  const couleurs = ['#D9EEFC', '#A8D8F5', '#69B9EC'];
  const color = couleurs[crc32(new TextEncoder().encode(name)) % 3];
  // Première lettre des deux premiers mots : « Salma Bennani » donne SB
  const mots = name.trim().split(/\s+/);
  let initiales = mots[0].charAt(0);
  if (mots.length > 1) initiales += mots[1].charAt(0);
  return `<span class="${size} shrink-0 grid place-items-center rounded-full font-extrabold" style="background:${color};color:#123F5F" aria-hidden="true">${e(initiales.toUpperCase())}</span>`;
}

/** Avatar + nom + email (ou ville), pour les tableaux et les listes. */
function person(name, sub) {
  return `<span class="flex items-center gap-3">${avatar(name)}<span class="min-w-0"><b class="block font-bold">${e(name)}</b><span class="block text-[13.5px] text-muted truncate max-w-[210px] md:max-w-[172px]" title="${e(sub)}">${e(sub)}</span></span></span>`;
}

/** Icône et nom d'un type de don. */
function catPill(code) {
  const c = cats()[code];
  return `<span class="inline-flex items-center gap-2.5 font-semibold"><span class="w-8 h-8 shrink-0 grid place-items-center rounded-[10px] bg-brand-soft text-brand">${ic(c.icon, 'w-4 h-4')}</span>${e(c.name)}</span>`;
}

/** Lien présenté comme un bouton. */
function btnLink(text, href, classes = 'btn--light', icon = 'arrow-right') {
  return `<a class="btn ${classes}" href="${e(href)}">${text}${ic(icon, 'move')}</a>`;
}

/** Bouton de téléchargement (voir files dans outils/page.js). */
function btnExport(text, file, classes, icon) {
  return `<button type="button" class="btn ${classes}" data-export="${file}">${text}${ic(icon, 'move')}</button>`;
}

/** Message affiché quand une liste est vide. */
function emptyState(icon, text) {
  return `<div class="grid justify-items-center gap-3 text-center px-6 py-14">${house(icon)}
  <p class="max-w-sm text-muted">${text}</p>
</div>`;
}
