/* Administrateurs : liste et ajout. */

/** Administrateurs qui correspondent aux filtres de l'adresse. */
function adminsFiltres() {
  const recherche = simple(get('q'));
  const ville = get('city');
  const an = get('annee');
  let admins = lesAdmins();
  if (recherche) admins = admins.filter((a) => simple(a.name + ' ' + a.email).includes(recherche));
  if (ville) admins = admins.filter((a) => a.city === ville);
  if (an) admins = admins.filter((a) => annee(a) === Number(an));
  return admins;
}

/** Tableau des administrateurs. moi : l'administrateur connecté. */
function tableauAdmins(admins, moi) {
  if (admins.length === 0) return emptyState('users', 'Aucun administrateur ne correspond à cette recherche.');
  let lignes = '';
  for (const a of admins) {
    let boutons = tools('admin', a.id, a.name, 'admin.html?id=' + a.id, `Supprimer l’accès de ${a.name} ?`);
    if (a.id === moi.id) {
      // Chacun modifie son propre compte dans Paramètres.
      boutons = `<span class="badge badge--info">Vous</span><a class="icon-btn icon-btn--sm" href="details.html?type=admin&amp;id=${a.id}" aria-label="Voir détails" title="Voir détails">${ic('eye')}</a><a class="icon-btn icon-btn--sm" href="settings.html" aria-label="Modifier mon profil">${ic('pencil')}</a>`;
    }
    lignes += `<tr>
      <td class="lead">${person(a.name, a.email)}</td>
      <td data-label="Ville">${e(a.city)}</td>
      <td data-label="Inscription">${fdate(a.created_at)}</td>
      <td data-label="Actions" class="num"><span class="inline-flex items-center justify-end gap-2">${boutons}</span></td></tr>`;
  }
  return `<table class="table table--stack">
    <thead>
      <tr>
        ${colonneTriable('Administrateur', 'nom')}
        ${colonneTriable('Ville', 'ville')}
        ${colonneTriable('Inscription', 'date')}
        <th scope="col" class="num">Actions</th>
      </tr>
    </thead>
    <tbody>${lignes}</tbody>
  </table>`;
}

page('users', {
  role: 'admin',

  show(u) {
    const admins = db().users.filter((x) => x.role === 'admin');
    // Nombre de donateurs par statut : { actif: 2300, en_attente: 3 }
    const donateurs = db().users.filter((x) => x.role === 'client');
    const count = regrouper(donateurs, (x) => x.status);
    const s = saisie();
    const v = s.values;
    const err = s.errors;

    // ----- Filtres : villes et années d'inscription, chacune une seule fois -----
    const villes = [['', 'Toutes les villes']];
    for (const ville of Object.keys(regrouper(admins, (a) => a.city))) {
      if (ville) villes.push([ville, ville]);
    }
    const annees = [['', 'Toutes les années']];
    for (const an of Object.keys(regrouper(admins, annee))) {
      annees.push([an, an]);
    }
    const listes = select('city', villes, get('city'), 'Ville') + select('annee', annees, get('annee'), 'Année');
    const liste = panel(
      'Administrateurs',
      'Tous reçoivent les notifications',
      filters('Nom ou email', listes),
      zoneListe()
    );
    return app(
      'users',
      'Utilisateurs',
      u,
      banner(
        'Utilisateurs',
        'Les personnes qui gèrent l’espace SOS VILLAGES.',
        'equipe.jpg',
        btnExport('Exporter en CSV', 'csv', 'btn--ghost', 'file-down'),
        'center 35%'
      ) +
        kpis([
          kpi('Administrateurs', n(admins.length), 'Accès complet', 'shield-check'),
          kpi('Donateurs actifs', n(count.actif || 0), 'Comptes validés', 'circle-check'),
          kpi('En attente', n(count.en_attente || 0), 'Comptes à valider', 'clock'),
          kpi('Refusés', n(count.refuse || 0), 'Connexion bloquée', 'circle-x')
        ]) +
        liste +
        `<section>
        <div data-aos="fade-up" class="card p-5 sm:p-7"><h2 class="text-lg font-extrabold mb-5">Ajouter un administrateur</h2>
          <form method="post" class="space-y-5" novalidate>${input('Nom complet', 'name', v.name, 'text', 'autocomplete="off"', err.name)}${input('Email', 'email', v.email, 'email', 'autocomplete="off"', err.email)}${input('Mot de passe', 'password', '', 'password', 'autocomplete="new-password"', err.password)}<button class="btn btn--primary w-full">${ic('user-plus')}Ajouter</button></form></div>
      </section>`
    );
  },

  liste() {
    const admins = trier(adminsFiltres(), {
      nom: (a) => a.name,
      ville: (a) => a.city,
      date: (a) => a.created_at
    });
    const p = paginer(admins);
    return tableauEtPages(tableauAdmins(p.rows, user()), p, 'administrateurs');
  },

  files: {
    csv() {
      const lignes = [];
      for (const a of adminsFiltres()) {
        lignes.push([a.name, a.email, a.phone, a.city, a.created_at.slice(0, 10)]);
      }
      return csv('administrateurs-' + aujourdhui(), ['Nom', 'Email', 'Téléphone', 'Ville', 'Inscription'], lignes);
    }
  },

  verifier(v) {
    const err = {};
    const email = v.email.toLowerCase();
    if (v.name.length < 3 || v.name.length > 100) err.name = 'Indiquez le nom complet.';
    if (!emailValide(email)) err.email = 'Cette adresse email n’est pas valide.';
    else if (emailPris(email)) err.email = 'Un compte existe déjà avec cet email.';
    if (!motDePasseValide(v.password)) err.password = '8 caractères ou plus.';
    return err;
  },

  async send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const err = PAGE.verifier(v);
    if (aDesErreurs(err)) return refuser(v, err);
    const email = v.email.toLowerCase();
    const password = await hacher(v.password);
    changer(() => {
      ajouter('users', {
        role: 'admin',
        name: v.name,
        email: email,
        password: password,
        phone: '',
        city: '',
        type: 'Particulier',
        status: 'actif',
        created_at: dateTexte()
      });
    });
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
    const s = saisie();
    const err = s.errors;
    // Valeurs du compte, remplacées par la dernière saisie si elle a été refusée
    const v = fusionner(row, s.values);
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

  verifier(v) {
    const id = Number(get('id'));
    const err = {};
    const email = v.email.toLowerCase();
    if (v.name.length < 3 || v.name.length > 100) err.name = 'Indiquez le nom complet.';
    if (!emailValide(email)) err.email = 'Cette adresse email n’est pas valide.';
    else if (emailPris(email, id)) err.email = 'Un compte existe déjà avec cet email.';
    if (v.password && !motDePasseValide(v.password)) err.password = '8 caractères ou plus.';
    return err;
  },

  async send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const id = Number(get('id'));
    const err = PAGE.verifier(v);
    if (aDesErreurs(err)) return refuser(v, err);
    const email = v.email.toLowerCase();
    const data = { name: v.name, email: email };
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
