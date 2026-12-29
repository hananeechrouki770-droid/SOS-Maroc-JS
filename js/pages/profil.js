/* Profil et mot de passe. L'administrateur peut aussi remettre les données de départ. */

page('settings', {
  role: 'tous',

  show(u) {
    const s = saisie();
    const err = s.errors;
    // Valeurs du compte, remplacées par la dernière saisie si elle a été refusée
    const v = fusionner(u, s.values);

    // L'administrateur a une partie en plus : remettre les données de départ.
    let onglet = 'Mon profil';
    let partieAdmin = '';
    if (u.role === 'admin') {
      onglet = 'Paramètres';
      partieAdmin = `<section class="card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 class="font-extrabold">Données de démonstration</h2>
          <p class="mt-1 text-sm text-muted">Ce site garde ses données dans ce navigateur. Revenez aux données de départ en un clic.</p>
        </div>
        <form method="post" data-confirm="Effacer toutes les modifications et revenir aux données de départ ?" data-confirm-ok="Réinitialiser"><input type="hidden" name="form" value="depart"><button class="btn btn--danger">${ic('rotate-ccw')}Réinitialiser</button></form></section>`;
    }
    return app(
      'settings',
      onglet,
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
      ${partieAdmin}`
    );
  },

  verifier(v) {
    const err = {};
    if (v.form === 'profil') {
      if (v.name.length < 3 || v.name.length > 100) err.name = 'Indiquez votre nom complet.';
      if (v.phone && !telephoneValide(v.phone)) err.phone = 'Indiquez un numéro valide.';
      if (v.city.length > 60) err.city = '60 caractères au maximum.';
    }
    if (v.form === 'passe' && !motDePasseValide(v.new)) err.new = 'Choisissez 8 caractères ou plus.';
    return err;
  },

  async send(v, u) {
    if (!u) return go('login.html');
    const err = PAGE.verifier(v);
    // La page contient plusieurs formulaires ; le champ caché « form » indique lequel est envoyé.

    // ----- Remettre les données de départ -----
    if (v.form === 'depart') {
      if (u.role !== 'admin') return go('settings.html');
      reinitialiser();
      flash('Les données de départ sont de retour.');
      return go('settings.html');
    }

    // ----- Nom, téléphone et ville -----
    if (v.form === 'profil') {
      if (aDesErreurs(err)) return refuser(v, err);
      changer(() => {
        const compte = trouver('users', u.id);
        compte.name = v.name;
        compte.phone = v.phone;
        compte.city = v.city;
      });
      flash('Votre profil est à jour.');
      return go('settings.html');
    }

    // ----- Mot de passe -----
    const juste = await motDePasseJuste(v.current, u.password);
    if (!juste) err.current = 'Le mot de passe actuel est incorrect.';
    if (aDesErreurs(err)) return refuser(v, err);
    const password = await hacher(v.new);
    changer(() => {
      trouver('users', u.id).password = password;
    });
    flash('Votre mot de passe est changé.');
    go('settings.html');
  }
});

/* ====================================================================== */

/* Notifications du donateur ou de l'administrateur, qui peut répondre directement. */

/** Une notification. L'élément concerné peut avoir été supprimé : la ligne reste affichée, sans statut. */
function ligne(x, admin) {
  let don = null;
  let account = null;
  let icone = 'user-round';
  let nom = '';
  if (x.kind === 'don') {
    don = trouver('donations', x.ref_id);
    icone = 'gift';
    if (don) icone = cats()[don.category].icon;
    nom = 'DON-' + x.ref_id;
  } else {
    account = trouver('users', x.ref_id);
    if (account) nom = account.name;
  }
  // L'élément trouvé : un don, un compte, ou null
  const item = don || account;

  // L'administrateur voit aussi la remise et le message du don, ou les coordonnées du compte.
  let detail = '';
  if (admin && don) {
    detail = REMISES[don.method];
    if (don.message) detail += ` : « ${don.message} »`;
  }
  if (admin && account) detail = `${account.type}, ${account.email}, ${account.phone}`;
  if (detail) detail = `<p class="mt-1 text-[13.5px] text-muted break-words">${e(detail)}</p>`;

  // En attente : les boutons Accepter et Refuser. Déjà traité : le statut.
  let answer = '';
  if (admin && item) {
    if (item.status === 'en_attente') answer = `<div>${decide(x.kind, x.ref_id, nom)}</div>`;
    else answer = `<div>${badge(item.status)}</div>`;
  }
  // Une notification non lue a une couleur différente.
  let nouvelle = '';
  if (!x.read_at) nouvelle = 'card--new';
  return `<li class="card p-5 flex flex-wrap items-center gap-x-5 gap-y-4 ${nouvelle}">
    ${house(icone)}
    <div class="grow basis-64 min-w-0">
      <p class="font-extrabold">${e(x.title)}</p>
      <p class="text-[14.5px] text-muted">${e(x.body)}</p>${detail}
    </div>
    <time class="text-[13.5px] text-muted whitespace-nowrap">${ago(x.created_at)}</time>${answer}
  </li>`;
}

page('notifications', {
  role: 'tous',

  show(u) {
    const admin = u.role === 'admin';
    const count = unread(u.id);

    // Texte et bouton : seulement s'il reste des notifications non lues
    let texte = 'Vous êtes à jour';
    let bouton = '';
    if (count > 0) {
      texte = count + ' non lue';
      if (count > 1) texte += 's';
      bouton = `<form method="post"><button class="btn btn--line">${ic('check-check')}Tout marquer comme lu</button></form>`;
    }

    // Les 60 dernières notifications
    const list = db().notifications.filter((x) => x.user_id === u.id);
    list.sort((a, b) => b.id - a.id);
    let lignes = '';
    for (const x of list.slice(0, 60)) {
      lignes += ligne(x, admin);
    }

    // Message affiché quand la liste est vide
    let vide = '';
    if (list.length === 0) {
      let message = 'Vous serez prévenu ici dès que l’équipe répond.';
      if (admin) message = 'Les nouveaux comptes et les nouveaux dons apparaîtront ici.';
      vide = `<div class="card">${emptyState('bell', message)}</div>`;
    }
    return app(
      'notifications',
      'Notifications',
      u,
      `
      <div data-enter class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight">Notifications</h1>
          <p class="mt-2 text-muted">${texte}</p>
        </div>
        ${bouton}
      </div>
      ${vide}
      <ul class="space-y-3">${lignes}</ul>`
    );
  },

  // Bouton « Tout marquer comme lu »
  send(values, u) {
    if (u) {
      changer(() => {
        for (const x of db().notifications) {
          if (x.user_id === u.id && !x.read_at) x.read_at = dateTexte();
        }
      });
    }
    go('notifications.html');
  }
});
