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

page({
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
            btnExport('Exporter en Excel', 'excel', 'btn--ghost', 'sheet'),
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

  // Le fichier Excel respecte les filtres choisis.
  files: { excel: () => excelDonateurs(donateursFiltres().sort((a, b) => b.id - a.id)) }
});
