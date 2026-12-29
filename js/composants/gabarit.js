/* Gabarits : barre latérale des espaces privés, pages de connexion, fin de page et menu des langues. */

/** Titre de l'onglet du navigateur. */
function titre(text) {
  document.title = t(text) + ' | SOS VILLAGES';
}

/** Écran d'ouverture avec le logo, retiré par animations.js. */
const INTRO =
  '<div id="intro" class="intro" aria-hidden="true"><div class="intro__box text-center"><img class="intro__logo" src="assets/logo.png" alt="" width="784" height="228"><div class="intro__bar"><span></span></div></div></div>';
// Lien pour aller droit au contenu avec le clavier
const EVITER = '<a class="skip-link" href="#contenu">Aller au contenu</a>';

/** Liens des trois langues. La page et ses filtres restent les mêmes ; seul ?lang=… est ajouté. */
function langLinks() {
  let liens = '';
  for (const code in LANGUES) {
    const params = new URLSearchParams(location.search);
    params.set('lang', code);
    let actuelle = '';
    if (code === lang()) actuelle = ' aria-current="true"';
    liens += `<a href="${e('?' + params)}" hreflang="${code}" lang="${code}"${actuelle}>${LANGUES[code]}</a>`;
  }
  return liens;
}

/** Bouton avec un globe et le code de la langue ; il ouvre la liste (interface/interface.js). */
function langMenu(classes = '') {
  return `<div class="lang ${classes}"><button type="button" class="lang__button" data-popover="lang-menu" aria-expanded="false" aria-controls="lang-menu" aria-label="Choisir la langue">${ic('globe')}<span>${lang().toUpperCase()}</span>${ic('chevron-down', 'lang__arrow')}</button>
    <div id="lang-menu" class="popover lang__list">${langLinks()}</div>
  </div>`;
}

/** Bouton lune ou soleil (outils/theme.js). css/theme.css n'affiche que l'icône utile. */
function themeBouton(classes = '') {
  return `<button type="button" class="icon-btn ${classes}" data-theme-bouton aria-label="Changer entre le mode clair et le mode sombre">${ic('moon', 'theme-clair')}${ic('sun', 'theme-sombre')}</button>`;
}

/** Le même choix, écrit en toutes lettres dans les menus du téléphone. */
function themeLien() {
  return `<button type="button" class="nav-link w-full sm:hidden" data-theme-bouton>${ic('moon', 'theme-clair')}${ic('sun', 'theme-sombre')}<span class="theme-clair">Mode sombre</span><span class="theme-sombre">Mode clair</span></button>`;
}

// Menus : nom de la page, icône, texte
const MENU_ADMIN = [
  ['dashboard', 'layout-dashboard', 'Dashboard'],
  ['notifications', 'bell', 'Notifications'],
  ['donors', 'heart-handshake', 'Donateurs'],
  ['donations', 'hand-coins', 'Donations'],
  ['categories', 'shapes', 'Types de dons'],
  ['villages', 'map-pin', 'Villages'],
  ['users', 'users', 'Utilisateurs'],
  ['reports', 'chart-column', 'Rapports'],
  ['settings', 'settings', 'Paramètres']
];
const MENU_DONATEUR = [
  ['client', 'house', 'Mon espace'],
  ['notifications', 'bell', 'Notifications'],
  ['settings', 'settings', 'Mon profil']
];

/** Nombre de notifications non lues, dans une bulle. Elle est cachée s'il n'y en a pas. */
function bulle(nombre, classes) {
  let cache = '';
  if (nombre === 0) cache = ' hidden';
  return `<span class="count ${classes}" data-unread${cache}>${nombre}</span>`;
}

/** Liens du menu de gauche. active : la page affichée. */
function liensDuMenu(menu, active, nonLues) {
  let liens = '';
  for (const ligne of menu) {
    const nom = ligne[0];
    let actuelle = '';
    if (nom === active) actuelle = ' aria-current="page"';
    let nombre = '';
    if (nom === 'notifications') nombre = bulle(nonLues, 'ms-auto');
    liens += `<li><a class="nav-link" href="${nom}.html"${actuelle}>${ic(ligne[1])}${ligne[2]}${nombre}</a></li>`;
  }
  return liens;
}

/**
 * Page connectée : barre latérale, barre du haut et contenu.
 * data : chiffres des graphiques. intro : true pour montrer l'écran d'ouverture.
 */
function app(active, title, u, content, data = null, intro = false) {
  titre(title);
  CHIFFRES = data;
  const nonLues = unread(u.id);

  // Ce qui change selon le rôle
  let menu = MENU_DONATEUR;
  let role = 'Donateur';
  let recherche = '';
  let classeLangue = 'lang--small ms-auto';
  if (u.role === 'admin') {
    menu = MENU_ADMIN;
    role = 'Administrateur';
    classeLangue += ' md:ms-0';
    recherche = `<form class="relative hidden md:block w-full max-w-sm ms-auto" action="donors.html"><label><span class="sr-only">Rechercher un donateur</span>${ic('search', 'absolute start-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-muted')}<input class="field !ps-11" type="search" name="q" placeholder="Rechercher un donateur"></label></form>`;
  }
  let ouverture = '';
  if (intro) ouverture = INTRO;

  return `${EVITER}${ouverture}
  <div class="shell min-h-screen" data-poll>
    <div id="scrim" class="scrim fixed inset-0 z-40 bg-navy/50 backdrop-blur-sm lg:hidden"></div>
    <aside id="sidebar" class="sidebar fixed inset-y-0 start-0 z-50 flex flex-col w-[272px] bg-white border-e border-line overflow-y-auto">
      <div class="flex items-center justify-between gap-2 px-6 pt-6 pb-5">
        <a href="index.html" aria-label="SOS VILLAGES, retour au site"><img class="logo w-[172px] h-[52px]" src="assets/logo.png" alt="SOS VILLAGES" width="784" height="228"></a>
        <button id="menu-close" class="icon-btn lg:hidden" type="button" aria-label="Fermer le menu">${ic('x')}</button>
      </div>
      <nav class="px-4" aria-label="Navigation principale"><ul class="space-y-1">
        ${liensDuMenu(menu, active, nonLues)}
      </ul></nav>
      <div class="mt-auto p-4">
        ${themeLien()}
        <a href="index.html" class="nav-link">${ic('globe')}Voir le site</a>
        <form method="post" data-form="sortie"><button class="nav-link w-full">${ic('log-out')}Se déconnecter</button></form>
      </div>
    </aside>
    <div class="content lg:ps-[272px]">
      <header class="topbar glass sticky top-0 z-30 border-b border-line"><div class="max-w-[1480px] mx-auto flex items-center gap-3 h-[76px] px-4 sm:px-6 xl:px-10">
        <button id="menu-open" class="icon-btn lg:hidden" type="button" aria-label="Ouvrir le menu" aria-controls="sidebar" aria-expanded="false">${ic('menu')}</button>
        <p class="text-lg font-extrabold truncate">${title}</p>
        ${recherche}
        ${langMenu(classeLangue)}
        ${themeBouton('!hidden sm:!grid')}
        <a href="notifications.html" class="icon-btn relative" aria-label="Notifications">${ic('bell')}${bulle(nonLues, 'absolute -top-1.5 -end-1.5 ring-2 ring-white')}</a>
        <a href="settings.html" class="flex items-center gap-3 rounded-2xl sm:ps-1 sm:pe-3 py-1 hover:bg-brand-soft transition" aria-label="Mon profil">${avatar(u.name)}<span class="hidden sm:block leading-tight"><b class="block text-sm font-bold">${e(u.name)}</b><span class="text-[13px] text-muted">${role}</span></span></a>
      </div></header>
      <main id="contenu" class="max-w-[1480px] mx-auto px-4 sm:px-6 xl:px-10 py-6 sm:py-8 space-y-6 sm:space-y-7">${content}</main>
      <footer class="max-w-[1480px] mx-auto px-4 sm:px-6 xl:px-10 pb-8 text-[13.5px] text-muted">© ${new Date().getFullYear()} SOS VILLAGES</footer>
    </div>
  </div>`;
}

/** Pages de connexion et d'inscription : photo d'un côté, formulaire de l'autre. */
function authPage(title, image, quote, content) {
  titre(title);
  return `${EVITER}<div class="shell min-h-screen grid lg:grid-cols-2 bg-white">
    <div class="photo-hero on-dark hidden lg:flex items-end p-14"><img class="photo-hero__img" src="${photo(image)}" alt="">
      <div class="photo-hero__veil photo-hero__veil--up"></div>
      <p class="max-w-lg text-[40px] leading-[1.12] font-extrabold tracking-tight">${quote}</p>
    </div>
    <main id="contenu" class="flex flex-col px-5 sm:px-10 py-8">
      <div class="flex items-center justify-between gap-4"><a href="index.html" aria-label="SOS VILLAGES, accueil"><img class="logo w-[180px] h-[54px]" src="assets/logo.png" alt="SOS VILLAGES" width="784" height="228"></a>
        <div class="flex items-center gap-2 sm:gap-4">${langMenu('lang--small')}${themeBouton()}<a class="inline-flex items-center gap-2 min-h-[44px] text-sm font-bold link" href="index.html">${ic('arrow-left', 'w-4 h-4')}Retour au site</a></div>
      </div>
      <div data-enter class="w-full max-w-[440px] m-auto py-10">${content}</div>
    </main></div>`;
}

/** Fin de chaque page : message après une action et fenêtre de confirmation. shown = false : la page va changer, le message est gardé pour la suivante. */
function pied(shown) {
  let message = null;
  if (shown) message = reprendre('message');

  let text = '';
  let ouvert = '';
  let erreur = '';
  let icone = 'circle-check';
  if (message) {
    text = message.text;
    ouvert = 'is-open';
    if (!message.ok) {
      erreur = 'toast--error';
      icone = 'circle-alert';
    }
  }
  return `<div id="toast" class="toast ${ouvert} ${erreur}" role="status" aria-live="polite">${ic(icone)}<span>${e(text)}</span></div>
  <dialog id="confirm" class="dialog" aria-labelledby="confirm-text">${house('circle-alert')}<p id="confirm-text" class="mt-4 text-lg font-bold leading-snug"></p>
    <div class="mt-6 flex justify-end gap-3"><button type="button" class="btn btn--line" data-no>Annuler</button><button type="button" class="btn btn--danger" data-yes></button></div></dialog>`;
}
