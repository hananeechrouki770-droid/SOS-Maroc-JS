/* Administrateurs : liste et ajout. */

page('users', {
  role: 'admin',

  show(u) {
    const admins = db().users.filter((x) => x.role === 'admin');
    // Nombre de donateurs par statut : { actif: 2300, en_attente: 3 }
    const donateurs = db().users.filter((x) => x.role === 'client');
    const count = regrouper(donateurs, (x) => x.status);
    const { values: v, errors: err } = saisie();
    // Chacun modifie son propre compte dans Paramètres.
    const list = admins
      .map(
        (a) =>
          `<li class="flex flex-wrap items-center justify-between gap-3 py-4">${person(a.name, a.email)}<span class="flex items-center gap-2">${a.id === u.id ? `<span class="badge badge--info">Vous</span><a class="icon-btn icon-btn--sm" href="settings.html" aria-label="Modifier mon profil">${ic('pencil')}</a>` : tools('admin', a.id, a.name, 'admin.html?id=' + a.id, `Supprimer l’accès de ${a.name} ?`)}</span></li>`
      )
      .join('');
    return app(
      'users',
      'Utilisateurs',
      u,
      banner(
        'Utilisateurs',
        'Les personnes qui gèrent l’espace SOS VILLAGES.',
        'equipe.jpg',
        '',
        'center 35%'
      ) +
        kpis(
          kpi('Administrateurs', n(admins.length), 'Accès complet', 'shield-check'),
          kpi('Donateurs actifs', n(count.actif || 0), 'Comptes validés', 'circle-check'),
          kpi('En attente', n(count.en_attente || 0), 'Comptes à valider', 'clock'),
          kpi('Refusés', n(count.refuse || 0), 'Connexion bloquée', 'circle-x')
        ) +
        `<section class="grid xl:grid-cols-[1.4fr_1fr] gap-5 sm:gap-6 items-start">
        <div data-aos="fade-up" class="card p-5 sm:p-7">
          <h2 class="text-lg font-extrabold">Administrateurs</h2>
          <p class="mt-1 mb-3 text-sm text-muted">Tous reçoivent les notifications</p>
          <ul class="divide-y divide-line">${list}</ul>
        </div>
        <div data-aos="fade-up" class="card p-5 sm:p-7"><h2 class="text-lg font-extrabold mb-5">Ajouter un administrateur</h2>
          <form method="post" class="space-y-5" novalidate>${input('Nom complet', 'name', v.name, 'text', 'autocomplete="off"', err.name)}${input('Email', 'email', v.email, 'email', 'autocomplete="off"', err.email)}${input('Mot de passe', 'password', '', 'password', 'autocomplete="new-password"', err.password)}<button class="btn btn--primary w-full">${ic('user-plus')}Ajouter</button></form></div>
      </section>`
    );
  },

  async send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const err = {};
    const email = v.email.toLowerCase();
    if (v.name.length < 3 || v.name.length > 100) err.name = 'Indiquez le nom complet.';
    if (!emailValide(email)) err.email = 'Cette adresse email n’est pas valide.';
    else if (emailPris(email)) err.email = 'Un compte existe déjà avec cet email.';
    if (!motDePasseValide(v.password)) err.password = '8 caractères ou plus.';
    if (Object.keys(err).length) return refuser(v, err);
    const password = await hacher(v.password);
    changer(() =>
      ajouter('users', {
        role: 'admin',
        name: v.name,
        email,
        password,
        phone: '',
        city: '',
        type: 'Particulier',
        status: 'actif',
        created_at: dateTexte()
      })
    );
    flash(`L’administrateur ${v.name} est ajouté.`);
    go('users.html');
  }
});

/* ====================================================================== */

/* Fiche d'un administrateur : ?id=… */

page('admin', {
  role: 'admin',

  show(u) {
    const id = Number(get('id'));
    const row = trouver('users', id);
    // Son propre profil se modifie dans Paramètres.
    if (id === u.id) return go('settings.html');
    if (!row || row.role !== 'admin') {
      flash('Cet administrateur n’existe plus.', false);
      return go('users.html');
    }
    const { values, errors: err } = saisie();
    // Valeurs du compte, remplacées par la dernière saisie si elle a été refusée
    const v = { ...row, ...values };
    return app(
      'users',
      'Modifier un administrateur',
      u,
      formHead(
        e(row.name),
        'Administrateur depuis le ' + fdate(row.created_at),
        'users.html',
        'Tous les administrateurs'
      ) +
        `<form method="post" data-aos="fade-up" class="card p-5 sm:p-8 max-w-2xl space-y-5" novalidate>${input('Nom complet', 'name', v.name, 'text', 'autocomplete="off"', err.name)}${input('Email', 'email', v.email, 'email', 'autocomplete="off"', err.email)}${input('Nouveau mot de passe (facultatif)', 'password', '', 'password', 'autocomplete="new-password"', err.password)}${formButtons('users.html')}</form>`
    );
  },

  async send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const id = Number(get('id'));
    const err = {};
    const email = v.email.toLowerCase();
    if (v.name.length < 3 || v.name.length > 100) err.name = 'Indiquez le nom complet.';
    if (!emailValide(email)) err.email = 'Cette adresse email n’est pas valide.';
    else if (emailPris(email, id)) err.email = 'Un compte existe déjà avec cet email.';
    if (v.password && !motDePasseValide(v.password)) err.password = '8 caractères ou plus.';
    if (Object.keys(err).length) return refuser(v, err);
    const data = { name: v.name, email };
    if (v.password) data.password = await hacher(v.password);
    const done = changer(() => {
      const row = trouver('users', id);
      if (!row || row.role !== 'admin') return false;
      Object.assign(row, data);
      return true;
    });
    if (done) flash('L’administrateur est à jour.');
    else flash('Cet administrateur n’existe plus.', false);
    go('users.html');
  }
});
