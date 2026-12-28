/* Fiche d'un administrateur : ?id=… */

page({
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
