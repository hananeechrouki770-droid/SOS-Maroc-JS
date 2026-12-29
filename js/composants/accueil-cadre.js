/* Page d'accueil : en-tête, pied de page et message du logo. */

/** En-tête et menu. Les mêmes liens servent à l'ordinateur et au téléphone. */
function entete(u) {
  const nav = Object.entries(MENU)
    .map(
      ([anchor, text]) =>
        `<a class="whitespace-nowrap px-4 xl:px-1.5 min-[1360px]:px-3.5 py-3 rounded-xl text-[15px] font-semibold hover:bg-brand-soft hover:text-brand-ink transition" href="${anchor}">${text}</a>`
    )
    .join('');
  return `<header class="topbar fixed inset-x-0 top-0 z-50 p-3 sm:p-4">
    <div id="site-nav" class="bg-white relative max-w-[1320px] mx-auto flex items-center justify-between gap-4 h-[72px] ps-5 pe-3 rounded-[22px] transition-shadow duration-300">
      <a class="xl:shrink-0" href="index.html" aria-label="SOS VILLAGES, accueil"><img class="logo w-[150px] h-[46px] sm:w-[172px]" src="assets/logo.png" alt="SOS VILLAGES" width="784" height="228"></a>
      <nav class="hidden xl:flex" aria-label="Navigation du site">${nav}</nav>
      <div class="flex items-center gap-2">
        ${langMenu('hidden sm:block')}
        ${themeBouton('!hidden sm:!grid')}
        ${u ? `<a class="btn btn--primary !hidden sm:!inline-flex" href="${homeOf(u)}">${ic('layout-dashboard')}Mon espace</a>` : `<a class="btn btn--line !hidden md:!inline-flex" href="login.html">${ic('user-round')}Connexion</a>`}
        <a class="btn btn--sun" href="#dons">${ic('heart')}Faire un don</a>
        <button class="icon-btn xl:!hidden" type="button" data-popover="site-menu" aria-expanded="false" aria-controls="site-menu" aria-label="Menu">${ic('menu')}</button>
      </div>
      <nav id="site-menu" class="popover xl:hidden absolute right-0 left-0 top-[82px] flex flex-col p-3 bg-white rounded-3xl border border-line shadow-2xl" aria-label="Menu mobile">${nav}<a class="btn btn--primary mt-2" href="${u ? homeOf(u) : 'login.html'}">${u ? 'Mon espace' : 'Connexion'}</a>
        <div class="lang__row sm:hidden">${langLinks()}</div>
        ${themeLien()}
      </nav>
    </div>
  </header>`;
}

/** Pied de page en quatre colonnes. */
function piedDePage(u) {
  const social = RESEAUX.map(
    ([icon, name, url]) =>
      `<li>${url ? `<a href="${e(url)}" target="_blank" rel="noopener noreferrer" aria-label="${name} (nouvel onglet)">${ic(icon)}</a>` : `<span role="img" aria-label="${name} ${A_COMPLETER}" title="${name} ${A_COMPLETER}">${ic(icon)}</span>`}</li>`
  ).join('');
  const legal = Object.entries(PAGES_LEGALES)
    .map(
      ([text, url]) =>
        `<li>${url ? `<a class="footer__link" href="${url}">${text}</a>` : `<span>${text} ${A_COMPLETER}</span>`}</li>`
    )
    .join('');
  const link = (start, value) =>
    value
      ? `<a class="footer__link" href="${start}${e(value.replace(start === 'tel:' ? /[^0-9+]/g : /\s/g, ''))}">${e(value)}</a>`
      : A_COMPLETER;
  return `<footer class="footer">
    <div class="footer__main">
      <div>
        <a class="footer__logo" href="index.html" aria-label="SOS Villages d’Enfants Maroc, accueil"><img src="assets/logo.png" alt="" width="784" height="228" loading="lazy"></a>
        <p class="footer__slogan">Une famille, une protection et un avenir pour chaque enfant.</p>
        <ul class="footer__social" aria-label="Réseaux sociaux">${social}</ul>
      </div>
      <nav aria-labelledby="footer-decouvrir">
        <h2 class="footer__title" id="footer-decouvrir">Découvrir</h2>
        <ul>${Object.entries(MENU)
          .map(([anchor, text]) => `<li><a class="footer__link" href="${anchor}">${text}</a></li>`)
          .join('')}</ul>
      </nav>
      <nav aria-labelledby="footer-espaces">
        <h2 class="footer__title" id="footer-espaces">Espaces</h2>
        <ul>
          <li><a class="footer__link" href="login.html?role=client">Espace donateur</a></li>
          <li><a class="footer__link" href="${u ? homeOf(u) : 'register.html'}">Faire un don</a></li>
        </ul>
      </nav>
      <div>
        <h2 class="footer__title">Contact de l’association</h2>
        <address class="footer__contact">
          <p>${ic('map-pin')}<span><b>Adresse</b>${e(CONTACT.adresse || A_COMPLETER)}</span></p>
          <p>${ic('phone')}<span><b>Téléphone</b>${link('tel:', CONTACT.telephone)}</span></p>
          <p>${ic('mail')}<span><b>Email</b>${link('mailto:', CONTACT.email)}</span></p>
        </address>
      </div>
    </div>
    <div class="footer__bottom">
      <p>© 2026 SOS Villages d’Enfants Maroc · Site non officiel</p>
      <nav aria-label="Informations légales"><ul>${legal}</ul></nav>
    </div>
  </footer>`;
}

/** Message affiché quand on clique sur le logo (interface/home.js). Chaque mot est animé séparément. */
function messageDuLogo() {
  const words = t('Chaque enfant a le droit de vivre dignement et d’avoir une vie normale.').split(' ');
  return `<dialog id="message" class="message on-dark" aria-labelledby="message-text">
    <div class="skyline" aria-hidden="true"></div>
    <div class="message__in">
      <img class="message__logo" src="assets/logo.png" alt="" width="784" height="228">
      <p id="message-text" class="message__text">${words.map((word, k) => `<span style="--k:${k}">${word}</span> `).join('')}</p>
      <div class="message__go"><a class="btn btn--sun !min-h-[56px] !px-7" href="#dons">${ic('heart')}Faire un don</a><button type="button" class="btn btn--ghost !min-h-[56px] !px-7" data-message-close>Continuer la visite</button></div>
    </div>
  </dialog>`;
}
