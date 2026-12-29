/* Liste des donateurs : recherche, filtres, export Excel. */

/** Donateurs qui correspondent aux filtres de l'adresse, avec le total donné par chacun. */
function donateursFiltres() {
  const search = simple(get('q'));
  const status = get('status');
  const city = get('city');

  // Chaque filtre rempli enlève des lignes.
  let clients = db().users.filter((u) => u.role === 'client');
  if (search) {
    clients = clients.filter((u) => {
      return (
        simple(u.name).includes(search) || simple(u.email).includes(search) || simple(u.phone).includes(search)
      );
    });
  }
  if (STATUTS[status]) clients = clients.filter((u) => u.status === status);
  if (city) clients = clients.filter((u) => u.city === city);

  // Total des dons acceptés de chaque donateur : identifiant => montant
  const acceptes = db().donations.filter((d) => d.status === 'accepte');
  const totaux = regrouper(acceptes, (d) => d.user_id, montant);
  const liste = [];
  for (const u of clients) {
    // On ajoute le total à une copie : la base n'est pas modifiée.
    liste.push(fusionner(u, { given: totaux[u.id] || 0 }));
  }
  return liste;
}

/** Ordre de la liste : les demandes à valider en premier, puis les inscriptions récentes. */
function ordreDonateurs(a, b) {
  const attenteA = a.status === 'en_attente';
  const attenteB = b.status === 'en_attente';
  if (attenteA && !attenteB) return -1;
  if (attenteB && !attenteA) return 1;
  if (a.created_at > b.created_at) return -1;
  if (a.created_at < b.created_at) return 1;
  return b.id - a.id;
}

/** Villes des donateurs, chacune une seule fois, par ordre alphabétique. */
function lesVilles(clients) {
  const villes = [];
  for (const u of clients) {
    if (u.city && !villes.includes(u.city)) villes.push(u.city);
  }
  return villes.sort((a, b) => a.localeCompare(b, 'fr'));
}

/** Tableau des donateurs. */
function tableauDonateurs(donateurs) {
  if (donateurs.length === 0) return emptyState('users', 'Aucun donateur ne correspond à cette recherche.');
  let lines = '';
  for (const r of donateurs) {
    // Accepter et refuser : seulement pour un compte en attente
    let reponse = '';
    if (r.status === 'en_attente') reponse = decide('compte', r.id, r.name, true);
    const question = `Supprimer ${r.name} et tous ses dons (${dh(r.given)} acceptés) ? Cette action est définitive.`;
    const boutons = reponse + tools('compte', r.id, r.name, 'donor.html?id=' + r.id, question);
    lines += `<tr>
      <td class="lead">${person(r.name, r.email)}</td>
      <td data-label="Téléphone" class="whitespace-nowrap tabular-nums">${e(r.phone)}</td>
      <td data-label="Ville">${e(r.city)}</td>
      <td data-label="Inscription" class="whitespace-nowrap text-muted">${fdate(r.created_at)}</td>
      <td data-label="Total donné" class="num font-bold">${dh(r.given)}</td>
      <td data-label="Statut">${badge(r.status)}</td><td data-label="Actions" class="num"><span class="inline-flex justify-end gap-2">${boutons}</span></td></tr>`;
  }
  return `<table class="table table--stack">
      <thead>
        <tr>
          ${colonneTriable('Donateur', 'nom')}
          ${colonneTriable('Téléphone', 'telephone')}
          ${colonneTriable('Ville', 'ville')}
          ${colonneTriable('Inscription', 'date')}
          ${colonneTriable('Total donné', 'total', 'num')}
          ${colonneTriable('Statut', 'statut')}
          <th scope="col" class="num">Actions</th>
        </tr>
      </thead>
      <tbody>${lines}</tbody>
    </table>`;
}

page('donors', {
  role: 'admin',

  show(u) {
    const clients = db().users.filter((x) => x.role === 'client');
    const y = statsYear();
    const d = chartData(y);

    // ----- Bannière et boutons -----
    const boutons =
      btnLink('Ajouter un donateur', 'donor.html', 'btn--sun', 'plus') +
      btnExport('Exporter en Excel', 'excel', 'btn--ghost', 'sheet') +
      btnExport('Exporter en CSV', 'csv', 'btn--ghost', 'file-down');
    const sousTitre = 'Les personnes et organisations qui s’engagent aux côtés des enfants.';
    const entetePage = banner('Donateurs', sousTitre, 'benevoles.jpg', boutons, 'center 30%');

    // ----- Chiffres -----
    const actifs = clients.filter((x) => x.status === 'actif').length;
    const enAttente = clients.filter((x) => x.status === 'en_attente').length;
    const chiffres = kpis([
      kpi('Total Donateurs', n(actifs + enAttente), 'Hors demandes refusées', 'heart-handshake'),
      kpi('Actifs', n(actifs), 'Peuvent faire un don', 'circle-check'),
      kpi('Nouveaux en ' + y, n(somme(d.newDonors)), 'Inscriptions de l’année', 'user-plus'),
      kpi('À valider', n(enAttente), 'Attendent votre accord', 'clock')
    ]);

    // ----- Filtres et tableau -----
    const statuts = [
      ['', 'Tous les statuts'],
      ['en_attente', 'En attente'],
      ['actif', 'Actif'],
      ['refuse', 'Refusé']
    ];
    const villes = [['', 'Toutes les villes']];
    for (const ville of lesVilles(clients)) {
      villes.push([ville, ville]);
    }
    const listes =
      select('status', statuts, get('status'), 'Statut') + select('city', villes, get('city'), 'Ville');
    const liste = panel(
      'Liste des donateurs',
      'Les demandes à valider en premier',
      filters('Nom, email ou téléphone', listes),
      zoneListe()
    );

    // ----- Graphiques -----
    const inscriptions = chart('newDonors', 'Nouvelles inscriptions', 'Mois par mois en ' + y, 'h-[280px]');
    const parVille = chart('cities', 'Donateurs par ville', 'Les villes les plus engagées', 'h-[280px]');
    const graphiques = `<section class="grid lg:grid-cols-2 gap-5 sm:gap-6">${inscriptions}${parVille}</section>`;

    return app('donors', 'Donateurs', u, entetePage + chiffres + liste + graphiques, d);
  },

  liste() {
    const donateurs = trier(donateursFiltres().sort(ordreDonateurs), {
      nom: (u) => u.name,
      telephone: (u) => u.phone,
      ville: (u) => u.city,
      date: (u) => u.created_at,
      total: (u) => u.given,
      statut: (u) => u.status
    });
    const p = paginer(donateurs);
    return tableauEtPages(tableauDonateurs(p.rows), p, 'donateurs');
  },

  // Les fichiers respectent les filtres choisis.
  files: {
    excel() {
      return excelDonateurs(donateursFiltres().sort((a, b) => b.id - a.id));
    },
    csv() {
      return csvDonateurs(donateursFiltres().sort((a, b) => b.id - a.id));
    }
  }
});

/* ====================================================================== */

/* Fiche d'un donateur : création, ou modification avec ?id=… */

page('donor', {
  role: 'admin',

  show(u) {
    const id = Number(get('id')) || 0;
    const row = trouver('users', id);
    if (id && (!row || row.role !== 'client')) {
      flash('Ce donateur n’existe plus.', false);
      return go('donors.html');
    }
    const s = saisie();
    const err = s.errors;
    // Valeurs de départ, puis celles du donateur (row), puis la dernière saisie refusée
    let v = { name: '', email: '', phone: '', city: '', type: 'Particulier', status: 'actif' };
    v = fusionner(v, row);
    v = fusionner(v, s.values);

    let texteMotDePasse = 'Mot de passe (facultatif)';
    if (id) texteMotDePasse = 'Nouveau mot de passe (facultatif)';
    // Liste de [valeur, texte], comme le demande choice()
    const types = TYPES_DONATEUR.map((x) => [x, x]);
    const statuts = [
      ['actif', 'Actif'],
      ['en_attente', 'En attente'],
      ['refuse', 'Refusé']
    ];
    const form = `<form method="post" data-aos="fade-up" class="card p-5 sm:p-8" novalidate>
      <div class="grid md:grid-cols-2 gap-5">
        ${input('Nom complet', 'name', v.name, 'text', 'autocomplete="off"', err.name)}${input('Email', 'email', v.email, 'email', 'autocomplete="off"', err.email)}${input('Téléphone', 'phone', v.phone, 'tel', 'autocomplete="off"', err.phone)}${input('Ville', 'city', v.city, 'text', 'autocomplete="off"', err.city)}
        ${choice('Type', 'type', types, v.type)}${choice('Statut', 'status', statuts, v.status)}
        ${input(texteMotDePasse, 'password', '', 'password', 'autocomplete="new-password"', err.password)}
      </div>${formButtons('donors.html')}</form>`;

    // Nouveau donateur : seulement le formulaire
    if (!id) {
      const texte = 'Créez une fiche. Avec un mot de passe, le donateur peut se connecter.';
      const entetePage = formHead('Nouveau donateur', texte, 'donors.html', 'Tous les donateurs');
      return app('donors', 'Nouveau donateur', u, entetePage + form);
    }

    // Donateur existant : ses chiffres, ses dons, puis la suppression
    const dons = db().donations.filter((d) => d.user_id === id);
    dons.sort((a, b) => b.id - a.id);
    const acceptes = dons.filter((d) => d.status === 'accepte');
    const enAttente = dons.filter((d) => d.status === 'en_attente');
    const total = somme(acceptes.map(montant));
    const entetePage = formHead(
      e(row.name),
      'Inscrit le ' + fdate(row.created_at),
      'donors.html',
      'Tous les donateurs'
    );
    const chiffres = kpis([
      kpi('Total donné', dh(total), 'Dons acceptés', 'wallet'),
      kpi('Dons', n(dons.length), 'Depuis l’inscription', 'gift'),
      kpi('Acceptés', n(acceptes.length), 'Validés par l’équipe', 'circle-check'),
      kpi('En attente', n(enAttente.length), 'À valider', 'clock')
    ]);

    // Ses dons : un tableau, ou un message si la liste est vide
    let texteDons = 'Aucun don pour le moment';
    let tableau = emptyState('gift', 'Les dons de ce donateur apparaîtront ici.');
    let pagination = '';
    if (dons.length > 0) {
      const p = paginer(dons);
      texteDons = 'Les plus récents en premier';
      tableau = donationsTable(p.rows);
      pagination = pager(p, 'donations', '#ses-dons');
    }
    const bouton = btnLink('Ajouter un don', 'donation.html?donor=' + id, 'btn--line', 'plus');
    const sesDons = `<div id="ses-dons" class="scroll-mt-24">${panel('Ses dons', texteDons, bouton, tableau, pagination)}</div>`;

    const question = `Supprimer ${row.name} et ses ${n(dons.length)} dons (${dh(total)} acceptés) ? Cette action est définitive.`;
    const effacer = act(
      'compte',
      id,
      'supprimer',
      'btn btn--danger',
      ic('trash-2') + 'Supprimer',
      'Supprimer ' + row.name,
      question
    );
    const suppression = `<section class="card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 class="font-extrabold">Supprimer ce donateur</h2>
          <p class="mt-1 text-sm text-muted">Sa fiche et ses ${n(dons.length)} dons disparaissent des statistiques. Pour bloquer son accès, choisissez plutôt le statut Refusé.</p>
        </div>${effacer}
      </section>`;
    return app('donors', 'Fiche donateur', u, entetePage + chiffres + form + sesDons + suppression);
  },

  verifier(v) {
    const id = Number(get('id')) || 0;
    const err = {};
    const email = v.email.toLowerCase();
    if (v.name.length < 3 || v.name.length > 100) err.name = 'Indiquez le nom complet.';
    if (!emailValide(email)) err.email = 'Cette adresse email n’est pas valide.';
    else if (emailPris(email, id)) err.email = 'Un compte existe déjà avec cet email.';
    if (v.phone && !telephoneValide(v.phone)) err.phone = 'Indiquez un numéro valide.';
    if (v.city.length > 60) err.city = '60 caractères au maximum.';
    if (v.password && !motDePasseValide(v.password)) err.password = '8 caractères ou plus.';
    return err;
  },

  async send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const id = Number(get('id')) || 0;
    const err = PAGE.verifier(v);
    if (aDesErreurs(err)) return refuser(v, err);
    const email = v.email.toLowerCase();

    // Valeur inconnue dans le formulaire : on prend un choix par défaut.
    let type = v.type;
    if (!TYPES_DONATEUR.includes(type)) type = 'Particulier';
    let status = v.status;
    if (!['actif', 'en_attente', 'refuse'].includes(status)) status = 'actif';

    const data = { name: v.name, email: email, phone: v.phone, city: v.city, type: type, status: status };
    if (v.password) data.password = await hacher(v.password);
    const saved = changer(() => {
      // Nouveau donateur
      if (!id) {
        data.role = 'client';
        data.created_at = dateTexte();
        return ajouter('users', data);
      }
      // Donateur existant
      const row = trouver('users', id);
      if (!row) return 0;
      const changed = row.status !== data.status;
      // Object.assign copie les nouvelles valeurs dans la fiche existante.
      Object.assign(row, data);
      // Le donateur est prévenu si son compte vient d'être accepté ou refusé.
      if (changed && data.status !== 'en_attente') announce('compte', id, data.status === 'actif');
      return id;
    });
    // La fiche a pu être supprimée dans un autre onglet : la page l'annonce alors au rechargement.
    if (saved && id) flash('La fiche est à jour.');
    if (saved && !id) flash('Le donateur est ajouté.');
    go('donor.html?id=' + (saved || id));
  }
});
