/* Connexion : un onglet pour les donateurs, un onglet pour les administrateurs. */

page({
  show(u) {
    // Déjà connecté : directement vers son espace
    if (u) return go(homeOf(u));
    const admin = get('role') === 'admin';
    const { values, errors } = saisie();
    return authPage(
      'Connexion',
      admin ? 'sos-ait-ourir-entree.jpg' : 'hero.jpg',
      admin ? 'Derrière chaque don, une équipe engagée.' : 'Votre geste change le quotidien d’un enfant.',
      `
      <h1 class="text-[34px] leading-tight font-extrabold tracking-tight">${admin ? 'Espace administrateur' : 'Bienvenue'}</h1>
      <p class="mt-2 text-muted">${admin ? 'Validez les donateurs et les dons.' : 'Connectez-vous pour faire un don et suivre vos gestes.'}</p>
      <nav class="tabs mt-7" aria-label="Type de compte">
        <a href="login.html?role=client"${admin ? '' : ' aria-current="page"'}>${ic('heart')}Donateur</a>
        <a href="login.html?role=admin"${admin ? ' aria-current="page"' : ''}>${ic('shield-check')}Administrateur</a>
      </nav>
      ${errors.login ? `<p class="alert mt-5" role="alert">${ic('circle-alert')}${e(errors.login)}</p>` : ''}
      <form method="post" class="mt-6 space-y-5">
        <input type="hidden" name="role" value="${admin ? 'admin' : 'client'}">
        ${input('Email', 'email', values.email, 'email', 'required autocomplete="email" placeholder="vous@exemple.com"')}
        ${input('Mot de passe', 'password', '', 'password', 'required autocomplete="current-password"')}
        <button class="btn btn--primary w-full !min-h-[52px]">Se connecter${ic('arrow-right', 'move')}</button>
      </form>
      ${admin ? '' : '<p class="mt-7 text-center text-muted">Pas encore de compte ? <a class="font-bold link" href="register.html">Devenir donateur</a></p>'}`
    );
  },

  async send(values) {
    const email = values.email.toLowerCase();
    if (emailBloque(email))
      return refuser(values, { login: 'Trop de tentatives. Réessayez dans 15 minutes.' });
    // Le compte doit correspondre à l'email et au rôle choisi.
    const found = db().users.find((u) => u.email === email && u.role === values.role);
    if (!found || !(await motDePasseJuste(values.password, found.password))) {
      // Le message ne dit pas si l'email existe.
      ajouterEssai(email);
      return refuser(values, { login: 'Email ou mot de passe incorrect.' });
    }
    if (found.status === 'refuse')
      return refuser(values, { login: 'Ce compte n’a pas été accepté. Contactez l’équipe SOS VILLAGES.' });
    effacerEssais(email);
    sessionStorage.setItem('uid', found.id);
    go(homeOf(found));
  }
});
