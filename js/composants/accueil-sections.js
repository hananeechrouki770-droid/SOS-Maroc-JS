/* Page d'accueil : une fonction par section, dans l'ordre d'affichage. */

// Style commun à tous les titres de section
const TITRE_SECTION = 'text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08]';

/** Première section : un titre et, dessous, un village dont chaque maison est une photo. */
function sectionHero() {
  // Chaque mot du titre est animé séparément (interface/animations.js).
  const words = t('Offrez à un enfant une famille, une maison, un avenir.')
    .split(' ')
    .map(
      (w) =>
        `<span class="inline-block overflow-hidden pb-[.12em] -mb-[.12em] align-bottom"><span class="word inline-block">${w}</span></span>`
    )
    .join(' ');
  return `<section class="hero on-dark">
    <div class="hero__text">
      <h1 class="hero__title">${words}</h1>
      <p data-enter class="mt-5 text-lg sm:text-xl font-bold">SOS VILLAGES offre aux enfants un cadre de vie stable, aimant et sécurisant.</p>
      <div data-enter class="mt-7 flex flex-wrap justify-center gap-3"><a class="btn btn--sun !min-h-[58px] !px-8 !text-[17px]" href="#dons">${ic('heart')}Faire un don</a><a class="btn btn--ghost !min-h-[58px] !px-7" href="#initiative">${ic('play')}Voir la vidéo</a></div>
    </div>
    <div class="hero__village"><div class="skyline" aria-hidden="true"></div>
      ${MAISONS.map(([image, size, pos]) => `<div class="home ${size}"><img src="${photo(image)}" alt="" style="object-position:${pos}" fetchpriority="high"></div>`).join('')}
    </div>
  </section>`;
}

/** « En un coup d'œil » : une mosaïque de cases avec les chiffres et les accès principaux. */
function sectionApercu(d) {
  const y = d.year,
    top = Math.max(1, ...d.count);
  const donors = db().users.filter((u) => u.role === 'client' && u.status === 'actif').length;
  return `<section class="max-w-[1320px] mx-auto px-5 sm:px-8 pt-16 lg:pt-20" aria-label="En un coup d’œil"><div class="mosaic">
    <article class="tile tile--money on-dark" data-aos="fade-up">
      <p class="tile__label">Collectés en ${y}</p><p class="tile__big" data-count>${dh(somme(d.amount))}</p>
      <p class="mt-1 font-bold">${n(somme(d.categoryCounts))} dons acceptés</p>
      <div class="tile__bars" role="img" aria-label="Nombre de dons reçus chaque mois en ${y}">${d.count.map((v, i) => `<span title="${MOIS[i]} : ${n(v)} dons" style="height:${Math.max(4, Math.round((v / top) * 100))}%"></span>`).join('')}</div>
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

/** Vidéos de la visite, sur un anneau en 3D (interface/carousel.js). --i : place de la carte sur l'anneau. */
function sectionVideo() {
  const cards = VIDEOS.map(
    ([file, title, time, ratio], i) => `<figure class="orbit__card" style="--i:${i}" data-ratio="${ratio}">
      <video src="assets/video/${file}.mp4" poster="assets/video/${file}.jpg" preload="none" muted loop playsinline tabindex="-1"></video>
      <button type="button" class="orbit__play" aria-label="Lire : ${title}"><span class="orbit__icon">${ic('play', 'w-6 h-6')}</span><span class="orbit__name"><b>${title}</b><small>${time}</small></span></button>
    </figure>`
  ).join('');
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

/** Missions : un seul panneau ouvert à la fois (interface/home.js). */
function sectionMissions() {
  return `<section id="missions" class="bg-brand-soft py-20 lg:py-28"><div class="max-w-[1320px] mx-auto px-5 sm:px-8">
    <div data-aos="fade-up" class="grid lg:grid-cols-2 gap-5 lg:gap-16 items-end mb-12">
      <h2 class="${TITRE_SECTION}">Grandir entouré change tout</h2>
      <p class="text-lg leading-relaxed text-muted">Cinq missions, un seul but : donner à chaque enfant les moyens de tracer sa route.</p>
    </div>
    <div class="panels">${MISSIONS.map(([icon, title, text, image], i) => `<button type="button" class="panel" aria-expanded="${i === 0}"><img src="${photo(image)}" alt="" loading="lazy"><span class="panel__in"><span class="panel__icon">${ic(icon, 'w-6 h-6')}</span><span class="panel__title">${title}</span><span class="panel__text"><span>${text}</span></span></span></button>`).join('')}</div>
  </div></section>`;
}

/** Villages : une frise de 1985 à aujourd'hui. Un clic sur une année affiche le village (interface/home.js). */
function sectionVillages() {
  const years = VILLAGES.map(
    (v, i) =>
      `<button type="button" role="tab" id="annee-${i}" aria-controls="village-${i}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}><b>${v.annee}</b><span>${v.nom}</span></button>`
  ).join('');
  const details = VILLAGES.map(
    (
      v,
      i
    ) => `<article class="village" role="tabpanel" id="village-${i}" aria-labelledby="annee-${i}" tabindex="0"${i ? ' hidden' : ''}>
      <figure class="village__photo"><img src="${photo(v.photo)}" alt="${v.alt}" loading="lazy" style="object-position:${v.cadrage}">${v.legende ? `<figcaption>${v.legende}</figcaption>` : ''}</figure>
      <div class="village__text"><h3 class="text-3xl lg:text-4xl font-extrabold tracking-tight">${v.nom}</h3><p class="mt-1 text-lg text-muted">${v.lieu}</p>
        <p class="mt-6 text-lg leading-relaxed">${v.texte}</p>
        <dl class="village__facts"><div><dt>Ouverture</dt><dd>${v.annee}</dd></div><div><dt>Maisons familiales</dt><dd>${v.maisons}</dd></div></dl>
        <button type="button" class="btn btn--line mt-7" data-chat-ask="Parle-moi de ${v.nom}">${ic('message-circle')}En savoir plus</button></div>
    </article>`
  ).join('');
  return `<section id="villages" class="pt-20 lg:pt-28 pb-6 lg:pb-8"><div class="max-w-[1320px] mx-auto px-5 sm:px-8" data-villages>
    <div data-aos="fade-up" class="max-w-3xl mb-10">
      <h2 class="${TITRE_SECTION}">Quarante ans, six villages</h2>
      <p class="mt-5 text-lg leading-relaxed text-muted">Du Haut Atlas à la lagune de Dakhla, une nouvelle maison s’ouvre à chaque étape.</p>
    </div>
    <div class="years" role="tablist" aria-label="Villages, par année d’ouverture" data-aos="fade-up">${years}</div>${details}
  </div></section>`;
}

/** Faire un don : le résumé est mis à jour en direct par interface/home.js. */
function sectionDon() {
  const types = Object.values(cats(true));
  return `<section id="dons" class="py-20 lg:py-28"><div class="max-w-[1320px] mx-auto px-5 sm:px-8">
    <div data-aos="fade-up" class="max-w-2xl mb-12">
      <h2 class="${TITRE_SECTION}">Votre geste commence ici</h2>
      <p class="mt-5 text-lg leading-relaxed text-muted">Un virement, un cartable ou un manteau : choisissez ce que vous voulez offrir.</p>
    </div>
    <form class="gift" method="post">
      <fieldset data-aos="fade-up" class="min-w-0"><legend class="sr-only">Type de don</legend><div class="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        ${types.map((c, i) => `<label class="choice"><input type="radio" class="sr-only" name="type" value="${c.code}" data-name="${e(c.name)}"${i ? '' : ' checked'}><img src="${photo(c.image)}" alt="" loading="lazy"><span>${e(c.name)}</span>${ic('circle-check', 'choice__tick')}</label>`).join('')}
      </div></fieldset>
      <div class="gift__side" data-aos="fade-up"><div class="card p-6 sm:p-7 !border-brand-pastel">
        <p class="text-sm text-muted">Votre don</p>
        <p class="mt-1 text-xl font-extrabold" data-gift-type>${e(types[0]?.name)}</p>
        <p class="min-h-[52px] text-[42px] leading-tight font-extrabold tracking-tight text-brand" data-gift-amount aria-live="polite">250 DH</p>
        <fieldset class="mt-5">
          <legend class="mb-3 text-sm font-bold">Montant ou valeur estimée</legend>
          <div class="grid grid-cols-2 gap-3">${[100, 250, 500, 1000].map((v) => `<label class="amount"><input type="radio" class="sr-only" name="puce" value="${v}"${v === 250 ? ' checked' : ''}>${dh(v)}</label>`).join('')}</div>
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
  return `<section id="transparence" class="py-20 lg:py-28 bg-brand-soft"><div class="max-w-[1320px] mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-12 items-center">
    <div data-aos="fade-up">
      <h2 class="${TITRE_SECTION}">Chaque don est vérifié et suivi</h2>
      <ol class="steps mt-10 space-y-8">${steps
        .map(
          ([title, text], i) => `<li><span>${i + 1}</span>
          <div><b class="text-xl">${title}</b>
            <p class="mt-1 text-muted">${text}</p>
          </div>
        </li>`
        )
        .join('')}
      </ol>
      <div class="mt-9">${btnLink(u ? 'Ouvrir mon espace' : 'Créer mon compte', u ? homeOf(u) : 'register.html', 'btn--primary')}</div>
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
  return `<section id="questions" class="py-20 lg:py-28"><div class="max-w-[1320px] mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
    <div data-aos="fade-up" class="min-w-0"><h2 class="${TITRE_SECTION}">Posez votre question</h2>
      <p class="mt-5 max-w-lg text-lg leading-relaxed text-muted">Les villages, la vie des enfants, les visites, les dons : l’assistant répond tout de suite, à partir des informations publiées par l’association.</p>
      <form class="ask mt-8" data-chat-form><label class="sr-only" for="ask">Votre question</label><input id="ask" type="text" maxlength="300" autocomplete="off" placeholder="Votre question"><button class="btn btn--primary">${ic('send')}Demander</button></form>
      <p class="mt-3 text-sm text-muted">Français, darija, arabe ou anglais.</p></div>
    <ul class="asked min-w-0" data-aos="fade-up">${asked.map((text) => `<li><button type="button" data-chat-ask="${text}" dir="auto">${text}${ic('arrow-right')}</button></li>`).join('')}</ul>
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
