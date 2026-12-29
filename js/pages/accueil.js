/* Page d'accueil. Chaque section est une fonction de composants/accueil.js. */

page('index', {
  // Page publique : u vaut null pour un visiteur.
  show(u) {
    const d = chartData(statsYear());
    titre('Chaque enfant mérite une famille');
    const sections =
      sectionHero() +
      sectionApercu(d) +
      sectionVideo() +
      sectionMissions() +
      sectionVillages() +
      sectionDon() +
      sectionTransparence(d, u) +
      sectionQuestions() +
      sectionAppel();
    return `${EVITER}${INTRO}<div class="progress" aria-hidden="true"></div>
      <div class="shell">
        ${entete(u)}
        <main id="contenu">${sections}</main>
        ${piedDePage(u)}
      </div>
      ${messageDuLogo()}${chatbotWindow()}`;
  },

  // Le geste choisi est gardé pendant l'inscription ou la connexion ; il remplira le formulaire de don.
  send(values, u) {
    let amount = entier(values.montant, 10, 1000000);
    // Montant invalide : le champ restera vide.
    if (amount === null) amount = '';
    garder('intent', { category: values.type, amount: amount });
    if (!u) go('register.html');
    else if (u.role === 'client') go('client.html#don');
    else go('donation.html');
  }
});

/* ====================================================================== */

/* Crédits photos. */

// Fichier => numéro de la photo sur Pexels, pour créer le lien vers l'original
const PEXELS = {
  hero: 33348034,
  enfants: 28555868,
  benevoles: 6591154,
  equipe: 6590928,
  'mission-protection': 28731612,
  'mission-famille': 4474043,
  'mission-education': 8363783,
  'mission-sante': 5998455,
  'mission-autonomie': 7972710,
  'don-financier': 7118214,
  'don-alimentaire': 6590920,
  'don-scolaire': 28503361,
  'don-medical': 5149757,
  'don-vetements': 6995066,
  'don-materiel': 6612082
};
const COMMONS = {
  Entrée: "Village_d,'enfants_sos.jpg",
  Portail: "Village_d,'enfants_sos_(10999).jpg",
  Panneau: "Village_d,'enfants_sos_(79246).jpg"
};

page('credits', {
  show() {
    titre('Crédits photos');
    let commons = '';
    for (const texte in COMMONS) {
      const adresse = 'https://commons.wikimedia.org/wiki/File:' + e(encodeURIComponent(COMMONS[texte]));
      commons += `<a class="font-bold link" href="${adresse}">${texte}</a>, `;
    }
    let pexels = '';
    for (const fichier in PEXELS) {
      const numero = PEXELS[fichier];
      pexels += `<li><a class="block card overflow-hidden" href="https://www.pexels.com/photo/${numero}/"><img class="w-full h-32 object-cover" src="assets/img/${fichier}.jpg" alt="" loading="lazy"><span class="block p-3 text-sm font-semibold">Photo ${numero}</span></a></li>`;
    }
    return `${EVITER}<main id="contenu" class="shell max-w-[1100px] mx-auto px-5 sm:px-8 py-12">
      <div class="flex items-center justify-between gap-4"><a href="index.html"><img class="logo w-[180px] h-[54px]" src="assets/logo.png" alt="SOS VILLAGES, accueil"></a>${themeBouton()}</div>
      <h1 class="mt-12 text-4xl font-extrabold tracking-tight">Crédits photos</h1>
      <p class="mt-3 max-w-2xl text-muted leading-relaxed">Les personnes visibles sur les photos Pexels ne sont pas des bénéficiaires de SOS VILLAGES.</p>
      <h2 class="mt-10 text-xl font-extrabold">Wikimedia Commons</h2>
      <ul class="mt-3 space-y-2">
        <li>Village d’Enfants SOS d’Ait Ourir, trois photos : ${commons}<bdi>راشراش</bdi>, <a class="underline" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a> (recadrées)</li>
      </ul>
      <h2 class="mt-10 text-xl font-extrabold">Photos des villages</h2>
      <p class="mt-2 max-w-2xl text-muted leading-relaxed">Imzouren et El Jadida : <a class="font-bold link" href="https://www.sos-maroc.org/nos-villages-denfants/">site officiel de l’association</a>, © SOS Villages d’Enfants Maroc. Ait Ourir, Dar Bouazza, Agadir et Dakhla (image du projet en 3D) : source [À compléter].</p>
      <h2 class="mt-10 text-xl font-extrabold">Pexels</h2>
      <p class="mt-2 text-muted">Photos gratuites sous <a class="underline" href="https://www.pexels.com/license/">licence Pexels</a>.</p>
      <ul class="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">${pexels}</ul>
    </main>`;
  }
});
