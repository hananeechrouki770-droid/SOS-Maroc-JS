/* Profil et mot de passe. L'administrateur peut aussi remettre les données de départ. */

page({
  role: 'tous',

  show(u) {
    const admin = u.role === 'admin';
    const { values, errors: err } = saisie();
    const v = { name: u.name, phone: u.phone, city: u.city, ...values };
    return app(
      'settings',
      admin ? 'Paramètres' : 'Mon profil',
      u,
      `
      <div data-enter class="flex flex-wrap items-center gap-5">${avatar(u.name, 'w-20 h-20 text-2xl')}
        <div>
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight">${e(u.name)}</h1>
          <p class="mt-1 text-muted break-all">${e(u.email)}</p>
        </div>
      </div>
      <div class="grid lg:grid-cols-2 gap-5 sm:gap-6 items-start">
        <form method="post" data-aos="fade-up" class="card p-5 sm:p-8 space-y-5" novalidate><input type="hidden" name="form" value="profil">
          <h2 class="text-lg font-extrabold">Informations</h2>
          ${input('Nom complet', 'name', v.name, 'text', 'autocomplete="name"', err.name)}${input('Téléphone', 'phone', v.phone, 'tel', 'autocomplete="tel"', err.phone)}${input('Ville', 'city', v.city, 'text', '', err.city)}
          <button class="btn btn--primary">${ic('check')}Enregistrer</button></form>
        <form method="post" data-aos="fade-up" class="card p-5 sm:p-8 space-y-5" novalidate><input type="hidden" name="form" value="passe">
          <h2 class="text-lg font-extrabold">Mot de passe</h2>
          ${input('Mot de passe actuel', 'current', '', 'password', 'autocomplete="current-password"', err.current)}${input('Nouveau mot de passe', 'new', '', 'password', 'autocomplete="new-password"', err.new)}
          <button class="btn btn--primary">${ic('lock')}Changer le mot de passe</button></form>
      </div>
      ${
        admin
          ? `<section class="card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 class="font-extrabold">Données de démonstration</h2>
          <p class="mt-1 text-sm text-muted">Ce site garde ses données dans ce navigateur. Revenez aux données de départ en un clic.</p>
        </div>
        <form method="post" data-confirm="Effacer toutes les modifications et revenir aux données de départ ?" data-confirm-ok="Réinitialiser"><input type="hidden" name="form" value="depart"><button class="btn btn--danger">${ic('rotate-ccw')}Réinitialiser</button></form></section>`
          : ''
      }`
    );
  },

  async send(v, u) {
    if (!u) return go('login.html');
    const err = {};
    // La page contient plusieurs formulaires ; le champ caché « form » indique lequel est envoyé.
    if (v.form === 'depart') {
      if (u.role !== 'admin') return go('settings.html');
      reinitialiser();
      flash('Les données de départ sont de retour.');
      return go('settings.html');
    }
    if (v.form === 'profil') {
      if (v.name.length < 3 || v.name.length > 100) err.name = 'Indiquez votre nom complet.';
      if (v.phone && !telephoneValide(v.phone)) err.phone = 'Indiquez un numéro valide.';
      if (v.city.length > 60) err.city = '60 caractères au maximum.';
      if (Object.keys(err).length) return refuser(v, err);
      changer(() => Object.assign(trouver('users', u.id), { name: v.name, phone: v.phone, city: v.city }));
      flash('Votre profil est à jour.');
      return go('settings.html');
    }
    if (!(await motDePasseJuste(v.current, u.password)))
      err.current = 'Le mot de passe actuel est incorrect.';
    if (!motDePasseValide(v.new)) err.new = 'Choisissez 8 caractères ou plus.';
    if (Object.keys(err).length) return refuser(v, err);
    const password = await hacher(v.new);
    changer(() => {
      trouver('users', u.id).password = password;
    });
    flash('Votre mot de passe est changé.');
    go('settings.html');
  }
});
