/* Connexion : un onglet pour les donateurs, un onglet pour les administrateurs. */

page('login', {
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

/* ====================================================================== */

/* Inscription d'un donateur. Le compte attend ensuite l'accord d'un administrateur. */

page('register', {
  show(u) {
    if (u) return go(homeOf(u));
    const { values: v, errors: err } = saisie();
    return authPage(
      'Devenir donateur',
      'enfants.jpg',
      'Ensemble, construisons un avenir meilleur pour chaque enfant.',
      `
      <h1 class="text-[34px] leading-tight font-extrabold tracking-tight">Devenir donateur</h1>
      <p class="mt-2 text-muted">Créez votre compte. L’équipe le valide avant votre premier don.</p>
      <form method="post" class="mt-7 space-y-5" novalidate>
        ${input('Nom complet', 'name', v.name, 'text', 'required autocomplete="name"', err.name)}
        ${input('Email', 'email', v.email, 'email', 'required autocomplete="email"', err.email)}
        <div class="grid sm:grid-cols-2 gap-5">${input('Téléphone', 'phone', v.phone, 'tel', 'required autocomplete="tel"', err.phone)}${input('Ville', 'city', v.city, 'text', 'required autocomplete="address-level2"', err.city)}</div>
        <div>
          <p class="mb-2 text-sm font-bold">Vous êtes</p>${select(
            'type',
            [
              ['Particulier', 'Un particulier'],
              ['Entreprise', 'Une entreprise'],
              ['Association', 'Une association']
            ],
            v.type,
            'Type de donateur',
            'block'
          )}
        </div>
        ${input('Mot de passe', 'password', '', 'password', 'required minlength="8" autocomplete="new-password"', err.password)}
        <button class="btn btn--primary w-full !min-h-[52px]">Créer mon compte${ic('arrow-right', 'move')}</button>
      </form>
      <p class="mt-7 text-center text-muted">Déjà inscrit ? <a class="font-bold link" href="login.html">Se connecter</a></p>`
    );
  },

  async send(v) {
    const err = {};
    const email = v.email.toLowerCase();
    if (v.name.length < 3 || v.name.length > 100) err.name = 'Indiquez votre nom complet.';
    if (!emailValide(email)) err.email = 'Cette adresse email n’est pas valide.';
    else if (emailPris(email)) err.email = 'Un compte existe déjà avec cet email.';
    if (!telephoneValide(v.phone)) err.phone = 'Indiquez un numéro de téléphone valide.';
    if (!v.city || v.city.length > 60) err.city = 'Indiquez votre ville.';
    if (!motDePasseValide(v.password)) err.password = 'Choisissez un mot de passe de 8 caractères ou plus.';
    if (Object.keys(err).length) return refuser(v, err);

    const password = await hacher(v.password);
    const id = changer(() => {
      const added = ajouter('users', {
        role: 'client',
        name: v.name,
        email,
        password,
        phone: v.phone,
        city: v.city,
        type: TYPES_DONATEUR.includes(v.type) ? v.type : 'Particulier',
        status: 'en_attente',
        created_at: dateTexte()
      });
      notifyAdmins(
        'compte',
        added,
        'Nouveau compte à valider',
        `${v.name} (${v.city}) souhaite devenir donateur.`
      );
      return added;
    });
    // Le nouveau donateur est connecté et voit que son compte attend la validation.
    sessionStorage.setItem('uid', id);
    flash('Votre compte est créé. L’équipe va le valider.');
    go('client.html');
  }
});
