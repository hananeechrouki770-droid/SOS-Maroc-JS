/* Liste des donateurs : recherche, filtres, export Excel. */

/** Donateurs qui correspondent aux filtres de l'adresse, avec le total donné par chacun. */
function donateursFiltres() {
  const search = simple(get('q'));
  const status = get('status');
  const city = get('city');

  // Chaque filtre rempli enlève des lignes.
  let clients = db().users.filter((u) => u.role === 'client');
  if (search)
    clients = clients.filter(
      (u) =>
        simple(u.name).includes(search) || simple(u.email).includes(search) || simple(u.phone).includes(search)
    );
  if (STATUTS[status]) clients = clients.filter((u) => u.status === status);
  if (city) clients = clients.filter((u) => u.city === city);

  // Total des dons acceptés de chaque donateur : identifiant => montant
  const acceptes = db().donations.filter((d) => d.status === 'accepte');
  const totaux = regrouper(acceptes, (d) => d.user_id, montant);
  // { ...u } fait une copie : la base n'est pas modifiée.
  return clients.map((u) => ({ ...u, given: totaux[u.id] || 0 }));
}

/** Ordre de la liste : les demandes à valider en premier, puis les inscriptions récentes. */
function ordreDonateurs(a, b) {
  const attenteA = a.status === 'en_attente';
  const attenteB = b.status === 'en_attente';
  if (attenteA && !attenteB) return -1;
  if (attenteB && !attenteA) return 1;
  if (a.created_at !== b.created_at) return a.created_at > b.created_at ? -1 : 1;
  return b.id - a.id;
}

page('donors', {
  role: 'admin',

  show(u) {
    const clients = db().users.filter((x) => x.role === 'client');
    const count = (status) => clients.filter((x) => x.status === status).length;
    const y = statsYear();
    const d = chartData(y);
    // Chaque ville une seule fois, par ordre alphabétique
    const cities = [];
    for (const x of clients) {
      if (x.city && !cities.includes(x.city)) cities.push(x.city);
    }
    cities.sort((a, b) => a.localeCompare(b, 'fr'));
    const p = paginer(donateursFiltres().sort(ordreDonateurs));
    const lines = p.rows
      .map(
        (r) =>
          `<tr>
      <td class="lead">${person(r.name, r.email)}</td>
      <td data-label="Téléphone" class="whitespace-nowrap tabular-nums">${e(r.phone)}</td>
      <td data-label="Ville">${e(r.city)}</td>
      <td data-label="Inscription" class="whitespace-nowrap text-muted">${fdate(r.created_at)}</td>
      <td data-label="Total donné" class="num font-bold">${dh(r.given)}</td>
      <td data-label="Statut">${badge(r.status)}</td>` +
          `<td data-label="Actions" class="num"><span class="inline-flex justify-end gap-2">${r.status === 'en_attente' ? decide('compte', r.id, r.name, true) : ''}${tools('compte', r.id, r.name, 'donor.html?id=' + r.id, `Supprimer ${r.name} et tous ses dons (${dh(r.given)} acceptés) ? Cette action est définitive.`)}</span></td></tr>`
      )
      .join('');
    const table = `<table class="table table--stack">
      <thead>
        <tr>
          <th scope="col">Donateur</th>
          <th scope="col">Téléphone</th>
          <th scope="col">Ville</th>
          <th scope="col">Inscription</th>
          <th scope="col" class="num">Total donné</th>
          <th scope="col">Statut</th>
          <th scope="col" class="num">Actions</th>
        </tr>
      </thead>
      <tbody>${lines}</tbody>
    </table>`;
    const search = filters(
      'Nom, email ou téléphone',
      select(
        'status',
        [
          ['', 'Tous les statuts'],
          ['en_attente', 'En attente'],
          ['actif', 'Actif'],
          ['refuse', 'Refusé']
        ],
        get('status'),
        'Statut'
      ) + select('city', [['', 'Toutes les villes'], ...cities.map((c) => [c, c])], get('city'), 'Ville')
    );

    return app(
      'donors',
      'Donateurs',
      u,
      [
        banner(
          'Donateurs',
          'Les personnes et organisations qui s’engagent aux côtés des enfants.',
          'benevoles.jpg',
          btnLink('Ajouter un donateur', 'donor.html', 'btn--sun', 'plus') +
            btnExport('Exporter en Excel', 'excel', 'btn--ghost', 'sheet') +
            btnExport('Exporter en CSV', 'csv', 'btn--ghost', 'file-down'),
          'center 30%'
        ),
        kpis(
          kpi(
            'Total Donateurs',
            n(count('actif') + count('en_attente')),
            'Hors demandes refusées',
            'heart-handshake'
          ),
          kpi('Actifs', n(count('actif')), 'Peuvent faire un don', 'circle-check'),
          kpi(`Nouveaux en ${y}`, n(somme(d.newDonors)), 'Inscriptions de l’année', 'user-plus'),
          kpi('À valider', n(count('en_attente')), 'Attendent votre accord', 'clock')
        ),
        panel(
          'Liste des donateurs',
          'Les demandes à valider en premier',
          search,
          lines ? table : emptyState('users', 'Aucun donateur ne correspond à cette recherche.'),
          pager(p, 'donateurs')
        ),
        `<section class="grid lg:grid-cols-2 gap-5 sm:gap-6">${chart('newDonors', 'Nouvelles inscriptions', `Mois par mois en ${y}`, 'h-[280px]')}${chart('cities', 'Donateurs par ville', 'Les villes les plus engagées', 'h-[280px]')}</section>`
      ].join(''),
      { data: d }
    );
  },

  // Les fichiers respectent les filtres choisis.
  files: {
    excel: () => excelDonateurs(donateursFiltres().sort((a, b) => b.id - a.id)),
    csv: () => csvDonateurs(donateursFiltres().sort((a, b) => b.id - a.id))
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
    const { values, errors: err } = saisie();
    // Valeurs de départ, puis celles du donateur (row), puis la dernière saisie (values)
    const v = {
      name: '',
      email: '',
      phone: '',
      city: '',
      type: 'Particulier',
      status: 'actif',
      ...row,
      ...values
    };
    const form = `<form method="post" data-aos="fade-up" class="card p-5 sm:p-8" novalidate>
      <div class="grid md:grid-cols-2 gap-5">
        ${input('Nom complet', 'name', v.name, 'text', 'autocomplete="off"', err.name)}${input('Email', 'email', v.email, 'email', 'autocomplete="off"', err.email)}${input('Téléphone', 'phone', v.phone, 'tel', 'autocomplete="off"', err.phone)}${input('Ville', 'city', v.city, 'text', 'autocomplete="off"', err.city)}
        ${choice(
          'Type',
          'type',
          TYPES_DONATEUR.map((x) => [x, x]),
          v.type
        )}${choice(
          'Statut',
          'status',
          [
            ['actif', 'Actif'],
            ['en_attente', 'En attente'],
            ['refuse', 'Refusé']
          ],
          v.status
        )}
        ${input(id ? 'Nouveau mot de passe (facultatif)' : 'Mot de passe (facultatif)', 'password', '', 'password', 'autocomplete="new-password"', err.password)}
      </div>${formButtons('donors.html')}</form>`;
    if (!id)
      return app(
        'donors',
        'Nouveau donateur',
        u,
        formHead(
          'Nouveau donateur',
          'Créez une fiche. Avec un mot de passe, le donateur peut se connecter.',
          'donors.html',
          'Tous les donateurs'
        ) + form
      );

    // Donateur existant : ses chiffres, ses dons, puis la suppression
    const dons = db().donations.filter((d) => d.user_id === id);
    dons.sort((a, b) => b.id - a.id);
    const p = paginer(dons);
    const accepted = dons.filter((d) => d.status === 'accepte');
    const sum = somme(accepted.map(montant));
    return app(
      'donors',
      'Fiche donateur',
      u,
      [
        formHead(e(row.name), 'Inscrit le ' + fdate(row.created_at), 'donors.html', 'Tous les donateurs'),
        kpis(
          kpi('Total donné', dh(sum), 'Dons acceptés', 'wallet'),
          kpi('Dons', n(dons.length), 'Depuis l’inscription', 'gift'),
          kpi('Acceptés', n(accepted.length), 'Validés par l’équipe', 'circle-check'),
          kpi('En attente', n(dons.filter((d) => d.status === 'en_attente').length), 'À valider', 'clock')
        ),
        form,
        `<div id="ses-dons" class="scroll-mt-24">${panel('Ses dons', dons.length ? 'Les plus récents en premier' : 'Aucun don pour le moment', btnLink('Ajouter un don', 'donation.html?donor=' + id, 'btn--line', 'plus'), dons.length ? donationsTable(p.rows) : emptyState('gift', 'Les dons de ce donateur apparaîtront ici.'), dons.length ? pager(p, 'donations', '#ses-dons') : '')}</div>`,
        `<section class="card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 class="font-extrabold">Supprimer ce donateur</h2>
          <p class="mt-1 text-sm text-muted">Sa fiche et ses ${n(dons.length)} dons disparaissent des statistiques. Pour bloquer son accès, choisissez plutôt le statut Refusé.</p>
        </div>${act('compte', id, 'supprimer', 'btn btn--danger', ic('trash-2') + 'Supprimer', 'Supprimer ' + row.name, `Supprimer ${row.name} et ses ${n(dons.length)} dons (${dh(sum)} acceptés) ? Cette action est définitive.`)}
      </section>`
      ].join('')
    );
  },

  async send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const id = Number(get('id')) || 0;
    const err = {};
    const email = v.email.toLowerCase();
    if (v.name.length < 3 || v.name.length > 100) err.name = 'Indiquez le nom complet.';
    if (!emailValide(email)) err.email = 'Cette adresse email n’est pas valide.';
    else if (emailPris(email, id)) err.email = 'Un compte existe déjà avec cet email.';
    if (v.phone && !telephoneValide(v.phone)) err.phone = 'Indiquez un numéro valide.';
    if (v.city.length > 60) err.city = '60 caractères au maximum.';
    if (v.password && !motDePasseValide(v.password)) err.password = '8 caractères ou plus.';
    if (Object.keys(err).length) return refuser(v, err);

    const data = {
      name: v.name,
      email,
      phone: v.phone,
      city: v.city,
      type: TYPES_DONATEUR.includes(v.type) ? v.type : 'Particulier',
      status: ['actif', 'en_attente', 'refuse'].includes(v.status) ? v.status : 'actif'
    };
    if (v.password) data.password = await hacher(v.password);
    const saved = changer(() => {
      if (!id) return ajouter('users', { role: 'client', password: null, ...data, created_at: dateTexte() });
      const row = trouver('users', id);
      if (!row) return 0;
      const changed = row.status !== data.status;
      Object.assign(row, data);
      // Le donateur est prévenu si son compte vient d'être accepté ou refusé.
      if (changed && data.status !== 'en_attente') announce('compte', id, data.status === 'actif');
      return id;
    });
    // La fiche a pu être supprimée dans un autre onglet : la page l'annonce alors au rechargement.
    if (saved) flash(id ? 'La fiche est à jour.' : 'Le donateur est ajouté.');
    go('donor.html?id=' + (saved || id));
  }
});
