/* Villages : liste avec recherche, filtres, tri et export CSV. */

const STATUTS_VILLAGE = [
  ['ouvert', 'Ouvert'],
  ['travaux', 'En travaux'],
  ['ferme', 'Fermé']
];

/** Villages qui correspondent aux filtres de l'adresse. */
function villagesFiltres() {
  const recherche = simple(get('q'));
  const statut = get('status');
  const periode = get('periode');

  // Copie de la liste : chaque filtre rempli enlève des lignes.
  let villages = db().villages.slice();
  if (recherche) villages = villages.filter((x) => simple(x.name + ' ' + x.place).includes(recherche));
  if (statut) villages = villages.filter((x) => x.status === statut);
  if (periode === 'avant') villages = villages.filter((x) => x.year < 2000);
  if (periode === 'depuis') villages = villages.filter((x) => x.year >= 2000);
  return villages;
}

/** Tableau des villages. */
function tableauVillages(villages) {
  if (villages.length === 0) return emptyState('map-pin', 'Aucun village ne correspond à cette recherche.');
  let lignes = '';
  for (const x of villages) {
    const question = `Supprimer le village ${x.name} ? Cette action est définitive.`;
    const boutons = tools('village', x.id, x.name, 'village.html?id=' + x.id, question);
    lignes += `<tr>
      <td class="lead">${person(x.name, x.place)}</td>
      <td data-label="Ouverture">${x.year}</td>
      <td data-label="Maisons" class="num font-bold">${x.houses}</td>
      <td data-label="Statut">${badge(x.status)}</td>
      <td data-label="Actions" class="num"><span class="inline-flex justify-end gap-2">${boutons}</span></td></tr>`;
  }
  return `<table class="table table--stack">
    <thead>
      <tr>
        ${colonneTriable('Village', 'nom')}
        ${colonneTriable('Ouverture', 'annee')}
        ${colonneTriable('Maisons', 'maisons', 'num')}
        ${colonneTriable('Statut', 'statut')}
        <th scope="col" class="num">Actions</th>
      </tr>
    </thead>
    <tbody>${lignes}</tbody>
  </table>`;
}

page('villages', {
  role: 'admin',

  show(u) {
    const villages = db().villages;
    const boutons =
      btnLink('Ajouter un village', 'village.html', 'btn--sun', 'plus') +
      btnExport('Exporter en CSV', 'csv', 'btn--ghost', 'file-down');
    const entetePage = banner('Villages', 'Les lieux où grandissent les enfants.', 'sos-ait-ourir.jpg', boutons);

    const ouverts = villages.filter((x) => x.status === 'ouvert').length;
    const travaux = villages.filter((x) => x.status === 'travaux').length;
    const maisons = somme(villages.map((x) => x.houses));
    const chiffres = kpis([
      kpi('Total Villages', n(villages.length), 'Dans tout le Maroc', 'map-pin'),
      kpi('Ouverts', n(ouverts), 'Accueillent des enfants', 'circle-check'),
      kpi('En travaux', n(travaux), 'Pas encore ouverts', 'clock'),
      kpi('Maisons', n(maisons), 'Dans tous les villages', 'house')
    ]);

    const statuts = [['', 'Tous les statuts']].concat(STATUTS_VILLAGE);
    const periodes = [
      ['', 'Toutes les années'],
      ['avant', 'Avant 2000'],
      ['depuis', 'Depuis 2000']
    ];
    const listes =
      select('status', statuts, get('status'), 'Statut') +
      select('periode', periodes, get('periode'), 'Ouverture');
    const liste = panel(
      'Liste des villages',
      'Dans l’ordre d’ouverture',
      filters('Nom ou lieu', listes),
      zoneListe()
    );
    return app('villages', 'Villages', u, entetePage + chiffres + liste);
  },

  liste() {
    const villages = trier(villagesFiltres(), {
      nom: (x) => x.name,
      annee: (x) => x.year,
      maisons: (x) => x.houses,
      statut: (x) => x.status
    });
    const p = paginer(villages);
    return tableauEtPages(tableauVillages(p.rows), p, 'villages');
  },

  files: {
    csv() {
      const lignes = [];
      for (const x of villagesFiltres()) {
        lignes.push([x.name, x.place, x.year, x.houses, STATUTS[x.status][2], x.description]);
      }
      const titres = ['Village', 'Lieu', 'Ouverture', 'Maisons', 'Statut', 'Description'];
      return csv('villages-' + aujourdhui(), titres, lignes);
    }
  }
});

/* ====================================================================== */

/* Fiche d'un village : création, ou modification avec ?id=… */

page('village', {
  role: 'admin',

  show(u) {
    const id = Number(get('id')) || 0;
    const row = trouver('villages', id);
    if (id && !row) {
      flash('Ce village n’existe plus.', false);
      return go('villages.html');
    }
    const s = saisie();
    const err = s.errors;
    // Valeurs de départ, puis celles du village (row), puis la dernière saisie refusée
    let v = { name: '', place: '', year: '', houses: '', status: 'ouvert', description: '' };
    v = fusionner(v, row);
    v = fusionner(v, s.values);

    let titreFiche = 'Nouveau village';
    if (row) titreFiche = 'Modifier un village';
    const entetePage = formHead(titreFiche, 'Remplissez les informations du village.', 'villages.html', 'Tous les villages');
    const form = `<form method="post" data-aos="fade-up" class="card p-5 sm:p-8" novalidate>
      <div class="grid md:grid-cols-2 gap-5">
        ${input('Nom', 'name', v.name, 'text', 'maxlength="60"', err.name)}
        ${input('Lieu', 'place', v.place, 'text', 'maxlength="60"', err.place)}
        ${input('Année d’ouverture', 'year', v.year, 'number', 'min="1980" max="2030"', err.year)}
        ${input('Nombre de maisons', 'houses', v.houses, 'number', 'min="1" max="100"', err.houses)}
        ${choice('Statut', 'status', STATUTS_VILLAGE, v.status)}
        <div class="md:col-span-2">${textarea('Description', 'description', v.description, 'maxlength="255"', err.description)}</div>
      </div>${formButtons('villages.html')}</form>`;
    return app('villages', titreFiche, u, entetePage + form);
  },

  verifier(v) {
    const err = {};
    if (v.name.length < 3 || v.name.length > 60) err.name = 'Entre 3 et 60 caractères.';
    if (v.place.length < 3 || v.place.length > 60) err.place = 'Entre 3 et 60 caractères.';
    if (entier(v.year, 1980, 2030) === null) err.year = 'Indiquez une année entre 1980 et 2030.';
    if (entier(v.houses, 1, 100) === null) err.houses = 'Indiquez un nombre entre 1 et 100.';
    if (v.description.length < 10 || v.description.length > 255) err.description = 'Entre 10 et 255 caractères.';
    return err;
  },

  send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const id = Number(get('id')) || 0;
    const err = PAGE.verifier(v);
    if (aDesErreurs(err)) return refuser(v, err);

    // Valeur inconnue dans le formulaire : on prend un choix par défaut.
    let status = v.status;
    if (!['ouvert', 'travaux', 'ferme'].includes(status)) status = 'ouvert';
    const data = {
      name: v.name,
      place: v.place,
      year: Number(v.year),
      houses: Number(v.houses),
      status: status,
      description: v.description
    };
    const done = changer(() => {
      // Nouveau village
      if (!id) return ajouter('villages', data);
      // Village existant
      const row = trouver('villages', id);
      if (!row) return 0;
      Object.assign(row, data);
      return id;
    });
    if (!done) flash('Ce village n’existe plus.', false);
    else if (id) flash('Le village est à jour.');
    else flash('Le village est ajouté.');
    go('villages.html');
  }
});
