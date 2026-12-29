/* Page d'accueil : en-tête, pied de page et message du logo. */

/** En-tête et menu. Les mêmes liens servent à l'ordinateur et au téléphone. */
function entete(u) {
  let nav = '';
  for (const ancre in MENU) {
    nav += `<a class="whitespace-nowrap px-4 xl:px-1.5 min-[1360px]:px-3.5 py-3 rounded-xl text-[15px] font-semibold hover:bg-brand-soft hover:text-brand-ink transition" href="${ancre}">${MENU[ancre]}</a>`;
  }
  // Visiteur : lien vers la connexion. Utilisateur connecté : lien vers son espace.
  let adresse = 'login.html';
  let texte = 'Connexion';
  let bouton = `<a class="btn btn--line !hidden md:!inline-flex" href="login.html">${ic('user-round')}Connexion</a>`;
  if (u) {
    adresse = homeOf(u);
    texte = 'Mon espace';
    bouton = `<a class="btn btn--primary !hidden sm:!inline-flex" href="${adresse}">${ic('layout-dashboard')}Mon espace</a>`;
  }
  return `<header class="topbar fixed inset-x-0 top-0 z-50 p-3 sm:p-4">
    <div id="site-nav" class="bg-white relative max-w-[1320px] mx-auto flex items-center justify-between gap-4 h-[72px] ps-5 pe-3 rounded-[22px] transition-shadow duration-300">
      <a class="xl:shrink-0" href="index.html" aria-label="SOS VILLAGES, accueil"><img class="logo w-[150px] h-[46px] sm:w-[172px]" src="assets/logo.png" alt="SOS VILLAGES" width="784" height="228"></a>
      <nav class="hidden xl:flex" aria-label="Navigation du site">${nav}</nav>
      <div class="flex items-center gap-2">
        ${langMenu('hidden sm:block')}
        ${themeBouton('!hidden sm:!grid')}
        ${bouton}
        <a class="btn btn--sun" href="#dons">${ic('heart')}Faire un don</a>
        <button class="icon-btn xl:!hidden" type="button" data-popover="site-menu" aria-expanded="false" aria-controls="site-menu" aria-label="Menu">${ic('menu')}</button>
      </div>
      <nav id="site-menu" class="popover xl:hidden absolute right-0 left-0 top-[82px] flex flex-col p-3 bg-white rounded-3xl border border-line shadow-2xl" aria-label="Menu mobile">${nav}<a class="btn btn--primary mt-2" href="${adresse}">${texte}</a>
        <div class="lang__row sm:hidden">${langLinks()}</div>
        ${themeLien()}
      </nav>
    </div>
  </header>`;
}

/** Lien pour appeler. Sans numéro : « [À compléter] ». */
function lienTelephone(numero) {
  if (!numero) return A_COMPLETER;
  // Dans le lien, on garde seulement les chiffres et le signe +.
  return `<a class="footer__link" href="tel:${e(numero.replace(/[^0-9+]/g, ''))}">${e(numero)}</a>`;
}

/** Lien pour écrire un email. Sans adresse : « [À compléter] ». */
function lienEmail(email) {
  if (!email) return A_COMPLETER;
  return `<a class="footer__link" href="mailto:${e(email.replaceAll(' ', ''))}">${e(email)}</a>`;
}

/** Pied de page en quatre colonnes. */
function piedDePage(u) {
  // Réseaux sociaux : [icône, nom, adresse]. Sans adresse, l'icône n'est pas un lien.
  let social = '';
  for (const reseau of RESEAUX) {
    const icone = ic(reseau[0]);
    const nom = reseau[1];
    const url = reseau[2];
    if (url) {
      social += `<li><a href="${e(url)}" target="_blank" rel="noopener noreferrer" aria-label="${nom} (nouvel onglet)">${icone}</a></li>`;
    } else {
      social += `<li><span role="img" aria-label="${nom} ${A_COMPLETER}" title="${nom} ${A_COMPLETER}">${icone}</span></li>`;
    }
  }
  let legal = '';
  for (const texte in PAGES_LEGALES) {
    const url = PAGES_LEGALES[texte];
    if (url) legal += `<li><a class="footer__link" href="${url}">${texte}</a></li>`;
    else legal += `<li><span>${texte} ${A_COMPLETER}</span></li>`;
  }
  let menu = '';
  for (const ancre in MENU) {
    menu += `<li><a class="footer__link" href="${ancre}">${MENU[ancre]}</a></li>`;
  }
  let adresseDon = 'register.html';
  if (u) adresseDon = homeOf(u);
  return `<footer class="footer">
    <div class="footer__main">
      <div>
        <a class="footer__logo" href="index.html" aria-label="SOS Villages d’Enfants Maroc, accueil"><img src="assets/logo.png" alt="" width="784" height="228" loading="lazy"></a>
        <p class="footer__slogan">Une famille, une protection et un avenir pour chaque enfant.</p>
        <ul class="footer__social" aria-label="Réseaux sociaux">${social}</ul>
      </div>
      <nav aria-labelledby="footer-decouvrir">
        <h2 class="footer__title" id="footer-decouvrir">Découvrir</h2>
        <ul>${menu}</ul>
      </nav>
      <nav aria-labelledby="footer-espaces">
        <h2 class="footer__title" id="footer-espaces">Espaces</h2>
        <ul>
          <li><a class="footer__link" href="login.html?role=client">Espace donateur</a></li>
          <li><a class="footer__link" href="${adresseDon}">Faire un don</a></li>
        </ul>
      </nav>
      <div>
        <h2 class="footer__title">Contact de l’association</h2>
        <address class="footer__contact">
          <p>${ic('map-pin')}<span><b>Adresse</b>${e(CONTACT.adresse || A_COMPLETER)}</span></p>
          <p>${ic('phone')}<span><b>Téléphone</b>${lienTelephone(CONTACT.telephone)}</span></p>
          <p>${ic('mail')}<span><b>Email</b>${lienEmail(CONTACT.email)}</span></p>
        </address>
      </div>
    </div>
    <div class="footer__bottom">
      <p>© 2026 SOS Villages d’Enfants Maroc · Site non officiel</p>
      <nav aria-label="Informations légales"><ul>${legal}</ul></nav>
    </div>
  </footer>`;
}

/** Message affiché quand on clique sur le logo (interface/interface.js). Chaque mot est animé séparément. */
function messageDuLogo() {
  const words = t('Chaque enfant a le droit de vivre dignement et d’avoir une vie normale.').split(' ');
  let phrase = '';
  for (let i = 0; i < words.length; i++) {
    phrase += `<span style="--k:${i}">${words[i]}</span> `;
  }
  return `<dialog id="message" class="message on-dark" aria-labelledby="message-text">
    <div class="skyline" aria-hidden="true"></div>
    <div class="message__in">
      <img class="message__logo" src="assets/logo.png" alt="" width="784" height="228">
      <p id="message-text" class="message__text">${phrase}</p>
      <div class="message__go"><a class="btn btn--sun !min-h-[56px] !px-7" href="#dons">${ic('heart')}Faire un don</a><button type="button" class="btn btn--ghost !min-h-[56px] !px-7" data-message-close>Continuer la visite</button></div>
    </div>
  </dialog>`;
}

/* ====================================================================== */

/* Page d'accueil : une fonction par section, dans l'ordre d'affichage. */

// Style commun à tous les titres de section
const TITRE_SECTION = 'text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08]';

/** Première section : un titre et, dessous, un village dont chaque maison est une photo. */
function sectionHero() {
  // Chaque mot du titre est animé séparément (interface/animations.js).
  const phrase = t('Offrez à un enfant une famille, une maison, un avenir.');
  const mots = [];
  for (const mot of phrase.split(' ')) {
    mots.push(
      `<span class="inline-block overflow-hidden pb-[.12em] -mb-[.12em] align-bottom"><span class="word inline-block">${mot}</span></span>`
    );
  }
  // Chaque maison : [photo, taille, cadrage]
  let maisons = '';
  for (const maison of MAISONS) {
    maisons += `<div class="home ${maison[1]}"><img src="${photo(maison[0])}" alt="" style="object-position:${maison[2]}" fetchpriority="high"></div>`;
  }
  return `<section class="hero on-dark">
    <div class="hero__text">
      <h1 class="hero__title">${mots.join(' ')}</h1>
      <p data-enter class="mt-5 text-lg sm:text-xl font-bold">SOS VILLAGES offre aux enfants un cadre de vie stable, aimant et sécurisant.</p>
      <div data-enter class="mt-7 flex flex-wrap justify-center gap-3"><a class="btn btn--sun !min-h-[58px] !px-8 !text-[17px]" href="#dons">${ic('heart')}Faire un don</a><a class="btn btn--ghost !min-h-[58px] !px-7" href="#initiative">${ic('play')}Voir la vidéo</a></div>
    </div>
    <div class="hero__village"><div class="skyline" aria-hidden="true"></div>
      ${maisons}
    </div>
  </section>`;
}

/** « En un coup d'œil » : une mosaïque de cases avec les chiffres et les accès principaux. */
function sectionApercu(d) {
  const y = d.year;
  // Nombre de dons du meilleur mois : sa barre est la plus haute.
  let plusGrand = 1;
  for (const nombre of d.count) {
    if (nombre > plusGrand) plusGrand = nombre;
  }
  let barres = '';
  for (let i = 0; i < 12; i++) {
    const hauteur = Math.max(4, Math.round((d.count[i] / plusGrand) * 100));
    barres += `<span title="${MOIS[i]} : ${n(d.count[i])} dons" style="height:${hauteur}%"></span>`;
  }
  const donors = db().users.filter((u) => u.role === 'client' && u.status === 'actif').length;
  return `<section class="max-w-[1320px] mx-auto px-5 sm:px-8 pt-16 lg:pt-20" aria-label="En un coup d’œil"><div class="mosaic">
    <article class="tile tile--money on-dark" data-aos="fade-up">
      <p class="tile__label">Collectés en ${y}</p><p class="tile__big" data-count>${dh(somme(d.amount))}</p>
      <p class="mt-1 font-bold">${n(somme(d.categoryCounts))} dons acceptés</p>
      <div class="tile__bars" role="img" aria-label="Nombre de dons reçus chaque mois en ${y}">${barres}</div>
      <p class="tile__axis" aria-hidden="true"><span>Janvier</span><span>Dons reçus par mois</span><span>Décembre</span></p>
    </article>
    <article class="tile tile--soft" data-aos="fade-up">${house('heart-handshake')}
      <p class="tile__big" data-count>${n(donors)}</p>
      <p class="text-muted">donateurs engagés</p>
    </article>
    <a class="tile tile--photo photo-card" data-aos="fade-up" href="#villages"><img src="assets/img/sos-ait-ourir-entree.jpg" alt="Entrée du Village d’Enfants SOS d’Ait Ourir" loading="lazy"><span class="tile__caption"><b>Depuis 1985</b>Ait Ourir, premier village SOS du Maroc</span></a>
    <button type="button" class="tile tile--ask" data-aos="fade-up" data-chat-open>${ic('message-circle-question', 'w-8 h-8')}<span><b>Une question ?</b>L’assistant répond en français, en darija, en arabe et en anglais.</span></button>
  </div></section>`;
}

/** Vidéos de la visite, sur un anneau en 3D (interface/interface.js). --i : place de la carte sur l'anneau. */
function sectionVideo() {
  let cards = '';
  for (let i = 0; i < VIDEOS.length; i++) {
    // Une vidéo : [fichier, titre, durée, format]
    const file = VIDEOS[i][0];
    const title = VIDEOS[i][1];
    const time = VIDEOS[i][2];
    const ratio = VIDEOS[i][3];
    cards += `<figure class="orbit__card" style="--i:${i}" data-ratio="${ratio}">
      <video src="assets/video/${file}.mp4" poster="assets/video/${file}.jpg" preload="none" muted loop playsinline tabindex="-1"></video>
      <button type="button" class="orbit__play" aria-label="Lire : ${title}"><span class="orbit__icon">${ic('play', 'w-6 h-6')}</span><span class="orbit__name"><b>${title}</b><small>${time}</small></span></button>
    </figure>`;
  }
  return `<section id="initiative" class="orbit-section pt-20 lg:pt-28"><div class="max-w-[1320px] mx-auto px-5 sm:px-8">
    <div data-aos="fade-up" class="max-w-4xl mx-auto text-center"><h2 class="${TITRE_SECTION}">Ils sont étudiants. Ils ont offert une journée de joie.</h2>
      <p class="mt-5 text-lg leading-relaxed text-muted">Le groupe Development Digital 105 est allé à la rencontre des enfants d’un village SOS : spectacle, mascottes et jeux en plein air.</p></div></div>
    <div class="orbit" data-orbit style="--n:${VIDEOS.length}" role="group" aria-label="Vidéos de la visite des étudiants">
      <div class="orbit__scene"><div class="orbit__floor" aria-hidden="true"></div><div class="orbit__turn">${cards}</div></div>
      <div class="orbit__bar">
        <button type="button" class="orbit__btn" data-orbit-step="-1" aria-label="Vidéo précédente">${ic('chevron-left', 'w-6 h-6')}</button>
        <button type="button" class="orbit__btn orbit__btn--wide" data-orbit-toggle><span data-when="turning">${ic('pause', 'w-5 h-5')}<span>Arrêter la rotation</span></span><span data-when="stopped">${ic('rotate-3d', 'w-5 h-5')}<span>Faire tourner</span></span></button>
        <button type="button" class="orbit__btn" data-orbit-step="1" aria-label="Vidéo suivante">${ic('chevron-right', 'w-6 h-6')}</button>
      </div>
    </div>
    <p class="px-5 pb-20 lg:pb-24 pt-10 text-center"><b class="block mb-5 text-xl">Et vous, quel sera votre geste ?</b><a class="btn btn--sun !min-h-[54px] !px-6" href="#dons">${ic('heart')}Je participe</a></p>
  </section>`;
}

/** Missions : un seul panneau ouvert à la fois (interface/interface.js). */
function sectionMissions() {
  let panneaux = '';
  for (let i = 0; i < MISSIONS.length; i++) {
    // Une mission : [icône, titre, texte, photo]. La première est ouverte.
    const icone = MISSIONS[i][0];
    const titreMission = MISSIONS[i][1];
    const texte = MISSIONS[i][2];
    const image = MISSIONS[i][3];
    panneaux += `<button type="button" class="panel" aria-expanded="${i === 0}"><img src="${photo(image)}" alt="" loading="lazy"><span class="panel__in"><span class="panel__icon">${ic(icone, 'w-6 h-6')}</span><span class="panel__title">${titreMission}</span><span class="panel__text"><span>${texte}</span></span></span></button>`;
  }
  return `<section id="missions" class="bg-brand-soft py-20 lg:py-28"><div class="max-w-[1320px] mx-auto px-5 sm:px-8">
    <div data-aos="fade-up" class="grid lg:grid-cols-2 gap-5 lg:gap-16 items-end mb-12">
      <h2 class="${TITRE_SECTION}">Grandir entouré change tout</h2>
      <p class="text-lg leading-relaxed text-muted">Cinq missions, un seul but : donner à chaque enfant les moyens de tracer sa route.</p>
    </div>
    <div class="panels">${panneaux}</div>
  </div></section>`;
}

/** Villages : une frise de 1985 à aujourd'hui. Un clic sur une année affiche le village (interface/interface.js). */
function sectionVillages() {
  let years = '';
  let details = '';
  for (let i = 0; i < VILLAGES.length; i++) {
    const v = VILLAGES[i];
    // Seul le premier village est affiché au départ.
    let horsClavier = '';
    let cache = '';
    if (i > 0) {
      horsClavier = ' tabindex="-1"';
      cache = ' hidden';
    }
    let legende = '';
    if (v.legende) legende = `<figcaption>${v.legende}</figcaption>`;
    years += `<button type="button" role="tab" id="annee-${i}" aria-controls="village-${i}" aria-selected="${i === 0}"${horsClavier}><b>${v.annee}</b><span>${v.nom}</span></button>`;
    details += `<article class="village" role="tabpanel" id="village-${i}" aria-labelledby="annee-${i}" tabindex="0"${cache}>
      <figure class="village__photo"><img src="${photo(v.photo)}" alt="${v.alt}" loading="lazy" style="object-position:${v.cadrage}">${legende}</figure>
      <div class="village__text"><h3 class="text-3xl lg:text-4xl font-extrabold tracking-tight">${v.nom}</h3><p class="mt-1 text-lg text-muted">${v.lieu}</p>
        <p class="mt-6 text-lg leading-relaxed">${v.texte}</p>
        <dl class="village__facts"><div><dt>Ouverture</dt><dd>${v.annee}</dd></div><div><dt>Maisons familiales</dt><dd>${v.maisons}</dd></div></dl>
        <button type="button" class="btn btn--line mt-7" data-chat-ask="Parle-moi de ${v.nom}">${ic('message-circle')}En savoir plus</button></div>
    </article>`;
  }
  return `<section id="villages" class="pt-20 lg:pt-28 pb-6 lg:pb-8"><div class="max-w-[1320px] mx-auto px-5 sm:px-8" data-villages>
    <div data-aos="fade-up" class="max-w-3xl mb-10">
      <h2 class="${TITRE_SECTION}">Quarante ans, six villages</h2>
      <p class="mt-5 text-lg leading-relaxed text-muted">Du Haut Atlas à la lagune de Dakhla, une nouvelle maison s’ouvre à chaque étape.</p>
    </div>
    <div class="years" role="tablist" aria-label="Villages, par année d’ouverture" data-aos="fade-up">${years}</div>${details}
  </div></section>`;
}

/** Faire un don : le résumé est mis à jour en direct par interface/interface.js. */
function sectionDon() {
  const types = Object.values(cats(true));
  // Le premier type et le montant 250 DH sont choisis au départ.
  let premierType = '';
  if (types.length > 0) premierType = types[0].name;
  let cartes = '';
  for (let i = 0; i < types.length; i++) {
    const c = types[i];
    let checked = '';
    if (i === 0) checked = ' checked';
    cartes += `<label class="choice"><input type="radio" class="sr-only" name="type" value="${c.code}" data-name="${e(c.name)}"${checked}><img src="${photo(c.image)}" alt="" loading="lazy"><span>${e(c.name)}</span>${ic('circle-check', 'choice__tick')}</label>`;
  }
  let montants = '';
  for (const valeur of [100, 250, 500, 1000]) {
    let checked = '';
    if (valeur === 250) checked = ' checked';
    montants += `<label class="amount"><input type="radio" class="sr-only" name="puce" value="${valeur}"${checked}>${dh(valeur)}</label>`;
  }
  return `<section id="dons" class="py-20 lg:py-28"><div class="max-w-[1320px] mx-auto px-5 sm:px-8">
    <div data-aos="fade-up" class="max-w-2xl mb-12">
      <h2 class="${TITRE_SECTION}">Votre geste commence ici</h2>
      <p class="mt-5 text-lg leading-relaxed text-muted">Un virement, un cartable ou un manteau : choisissez ce que vous voulez offrir.</p>
    </div>
    <form class="gift" method="post">
      <fieldset data-aos="fade-up" class="min-w-0"><legend class="sr-only">Type de don</legend><div class="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        ${cartes}
      </div></fieldset>
      <div class="gift__side" data-aos="fade-up"><div class="card p-6 sm:p-7 !border-brand-pastel">
        <p class="text-sm text-muted">Votre don</p>
        <p class="mt-1 text-xl font-extrabold" data-gift-type>${e(premierType)}</p>
        <p class="min-h-[52px] text-[42px] leading-tight font-extrabold tracking-tight text-brand" data-gift-amount aria-live="polite">250 DH</p>
        <fieldset class="mt-5">
          <legend class="mb-3 text-sm font-bold">Montant ou valeur estimée</legend>
          <div class="grid grid-cols-2 gap-3">${montants}</div>
        </fieldset>
        <label class="block mt-3"><span class="sr-only">Autre montant en dirhams</span><input class="field !min-h-[54px]" type="number" name="libre" min="10" max="1000000" step="1" inputmode="numeric" placeholder="Autre montant (DH)"></label><input type="hidden" name="montant" value="250">
        <button class="btn btn--primary w-full !min-h-[58px] !text-[17px] mt-5">${ic('heart')}<span data-gift-go>Offrir 250 DH</span></button>
        <p class="mt-4 text-sm text-muted leading-relaxed">Rien n’est prélevé en ligne. L’équipe valide votre don, puis vous contacte pour la remise.</p></div></div>
    </form>
  </div></section>`;
}

/** Transparence : les étapes d'un don et la répartition des dons. */
function sectionTransparence(d, u) {
  const steps = [
    ['Créez votre compte', 'L’équipe valide votre inscription.'],
    ['Proposez un don', 'Choisissez le type, la valeur et la remise.'],
    ['Recevez la réponse', 'Une notification vous prévient dès la validation.']
  ];
  let etapes = '';
  for (let i = 0; i < steps.length; i++) {
    etapes += `<li><span>${i + 1}</span>
          <div><b class="text-xl">${steps[i][0]}</b>
            <p class="mt-1 text-muted">${steps[i][1]}</p>
          </div>
        </li>`;
  }
  let bouton = btnLink('Créer mon compte', 'register.html', 'btn--primary');
  if (u) bouton = btnLink('Ouvrir mon espace', homeOf(u), 'btn--primary');
  return `<section id="transparence" class="py-20 lg:py-28 bg-brand-soft"><div class="max-w-[1320px] mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-12 items-center">
    <div data-aos="fade-up">
      <h2 class="${TITRE_SECTION}">Chaque don est vérifié et suivi</h2>
      <ol class="steps mt-10 space-y-8">${etapes}
      </ol>
      <div class="mt-9">${bouton}</div>
    </div>
    ${breakdown(d, `Dons acceptés en ${d.year}`)}
  </div></section>`;
}

/** Questions : la question tapée ou choisie ici s'ouvre dans le chatbot. */
function sectionQuestions() {
  const asked = [
    'Que deviennent les jeunes ?',
    'Fin kaymchiw lflous ?',
    'من هن أمهات SOS؟',
    'Comment devenir bénévole ?',
    'Wach n9der nzor chi village ?',
    'Peut-on donner sa Zakat ?'
  ];
  let questions = '';
  for (const texte of asked) {
    questions += `<li><button type="button" data-chat-ask="${texte}" dir="auto">${texte}${ic('arrow-right')}</button></li>`;
  }
  return `<section id="questions" class="py-20 lg:py-28"><div class="max-w-[1320px] mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
    <div data-aos="fade-up" class="min-w-0"><h2 class="${TITRE_SECTION}">Posez votre question</h2>
      <p class="mt-5 max-w-lg text-lg leading-relaxed text-muted">Les villages, la vie des enfants, les visites, les dons : l’assistant répond tout de suite, à partir des informations publiées par l’association.</p>
      <form class="ask mt-8" data-chat-form><label class="sr-only" for="ask">Votre question</label><input id="ask" type="text" maxlength="300" autocomplete="off" placeholder="Votre question"><button class="btn btn--primary">${ic('send')}Demander</button></form>
      <p class="mt-3 text-sm text-muted">Français, darija, arabe ou anglais.</p></div>
    <ul class="asked min-w-0" data-aos="fade-up">${questions}</ul>
  </div></section>`;
}

/** Dernière invitation avant le pied de page. */
function sectionAppel() {
  return `<section class="photo-hero on-dark"><img class="photo-hero__img" src="assets/img/enfants.jpg" alt="" loading="lazy" style="object-position:center 40%">
    <div class="photo-hero__veil photo-hero__veil--flat"></div>
    <div data-aos="fade-up" class="max-w-3xl mx-auto px-5 py-28 lg:py-36 text-center">
      <h2 class="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">Ensemble, construisons un avenir meilleur pour chaque enfant.</h2>
      <div class="mt-9"><a class="btn btn--sun !min-h-[54px] !px-7" href="#dons">${ic('heart')}Je fais un don</a></div>
    </div></section>`;
}
