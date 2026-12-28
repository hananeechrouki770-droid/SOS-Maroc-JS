/* Page d'accueil. Chaque section est une fonction de composants/accueil-sections.js. */

page({
  // Page publique : u vaut null pour un visiteur.
  show(u) {
    const d = chartData(statsYear());
    titre('Chaque enfant mérite une famille');
    return `${EVITER}${INTRO}<div class="progress" aria-hidden="true"></div>
      <div class="shell">
        ${entete(u)}
        <main id="contenu">${[sectionHero(), sectionApercu(d), sectionVideo(), sectionMissions(), sectionVillages(), sectionDon(), sectionTransparence(d, u), sectionQuestions(), sectionAppel()].join('')}</main>
        ${piedDePage(u)}
      </div>
      ${messageDuLogo()}${chatbotWindow()}`;
  },

  // Le geste choisi est gardé pendant l'inscription ou la connexion ; il remplira le formulaire de don.
  send(values, u) {
    const amount = entier(values.montant, 10, 1000000);
    // Montant invalide : le champ restera vide.
    garder('intent', { category: values.type, amount: amount === null ? '' : amount });
    if (!u) go('register.html');
    else go(u.role === 'client' ? 'client.html#don' : 'donation.html');
  }
});
