/* Liste des dons : recherche, filtres, export Excel et statistiques. */

/** Dons qui correspondent aux filtres de l'adresse, les plus récents en premier. */
function donsFiltres() {
  const q = get('q');
  const month = get('mois');
  const type = get('type');
  const status = get('status');
  // Copie de la liste : chaque filtre rempli enlève des lignes.
  let dons = [...db().donations];

  // « DON-125 » ou « 125 » : recherche par référence. Un autre texte : recherche du donateur.
  const ref = /^(?:DON-?)?(\d+)$/i.exec(q);
  if (ref) {
    dons = dons.filter((d) => d.id === Number(ref[1]));
  } else if (q) {
    const search = simple(q);
    const trouves = db().users.filter((u) => simple(u.name + '\n' + u.email).includes(search));
    const ids = new Set(trouves.map((u) => u.id));
    dons = dons.filter((d) => ids.has(d.user_id));
  }
  if (cats()[type]) dons = dons.filter((d) => d.category === type);
  if (/^\d{4}-\d{2}$/.test(month)) dons = dons.filter((d) => d.created_at.startsWith(month));
  if (STATUTS[status]) dons = dons.filter((d) => d.status === status);
  return dons.sort((a, b) => b.id - a.id);
}

/** Barre des statuts : une partie de couleur par statut, avec sa légende. */
function barreStatuts(parts, total, y) {
  return `<section data-aos="fade-up"><div class="card p-5 sm:p-7 grid lg:grid-cols-[auto_1fr] gap-x-12 gap-y-5 items-center">
    <div><h2 class="text-lg font-extrabold">Statut des dons</h2><p class="mt-1 text-sm text-muted">${n(total)} dons en ${y}</p></div>
    <div>
      <div class="flex gap-[3px] h-4" aria-hidden="true">${parts
        .filter(([, v]) => v)
        .map(
          ([, v, color]) => `<span class="h-full rounded-md" style="flex:${v};background:${color}"></span>`
        )
        .join('')}</div>
    <ul class="mt-4 flex flex-wrap gap-x-8 gap-y-2">${parts.map(([text, v, color]) => `<li class="flex items-center gap-3 text-sm"><span class="w-3 h-3 rounded-[4px]" style="background:${color}"></span><span class="text-muted">${text}</span><b class="tabular-nums">${n(v)}</b><span class="text-muted">(${total ? Math.round((v / total) * 100) : 0}%)</span></li>`).join('')}</ul></div>
  </div></section>`;
}

page('donations', {
  role: 'admin',

  show(u) {
    const y = statsYear();
    const d = chartData(y);
    const sum = somme(d.amount);
    const donsAnnee = db().donations.filter((x) => annee(x) === y);
    const accepte = donsAnnee.filter((x) => x.status === 'accepte').length;
    const en_attente = donsAnnee.filter((x) => x.status === 'en_attente').length;
    const refuse = donsAnnee.filter((x) => x.status === 'refuse').length;
    const total = donsAnnee.length;
    const p = paginer(donsFiltres());
    const search = filters(
      'Référence ou donateur',
      select('type', [['', 'Tous les types'], ...catOptions()], get('type'), 'Type') +
        select(
          'status',
          [
            ['', 'Tous les statuts'],
            ['en_attente', 'En attente'],
            ['accepte', 'Accepté'],
            ['refuse', 'Refusé']
          ],
          get('status'),
          'Statut'
        ) +
        `<label><span class="sr-only">Mois</span><input class="field font-semibold" type="month" name="mois" value="${e(get('mois'))}"></label>`
    );

    return app(
      'donations',
      'Donations',
      u,
      [
        banner(
          'Donations',
          'Suivez chaque don, de la proposition à la validation.',
          'don-alimentaire.jpg',
          btnLink('Ajouter un don', 'donation.html', 'btn--sun', 'plus') +
            btnLink('Dons à valider', 'donations.html?status=en_attente', 'btn--ghost') +
            btnExport('Exporter en Excel', 'excel', 'btn--ghost', 'sheet') +
            btnExport('Exporter en CSV', 'csv', 'btn--ghost', 'file-down')
        ),
        kpis(
          kpi('Total Donations', n(total), `Dons reçus en ${y}`, 'gift'),
          kpi('Total Collecté', dh(sum), `Dons acceptés en ${y}`, 'wallet', growth(sum, somme(d.amountPrev))),
          kpi('Don moyen', dh(accepte ? sum / accepte : 0), 'Par don accepté', 'scale'),
          kpi('En attente', n(en_attente), 'Dons à valider', 'clock')
        ),
        barreStatuts(
          [
            ['Acceptés', accepte, BLEU],
            ['En attente', en_attente, '#69B9EC'],
            ['Refusés', refuse, '#A8D8F5']
          ],
          total,
          y
        ),
        panel(
          'Registre des donations',
          'Les plus récentes en premier',
          search,
          donationsTable(p.rows),
          pager(p, 'donations')
        ),
        `<section class="grid xl:grid-cols-3 gap-5 sm:gap-6">${chart('monthly', 'Donations mensuelles', `Montants acceptés en ${y}`, 'h-[440px]', '', 'xl:col-span-2')}${breakdown(d, `Dons acceptés en ${y}`)}</section>`
      ].join(''),
      { data: d }
    );
  },

  // Les fichiers respectent les filtres choisis.
  files: {
    excel: () => excelDons(donsFiltres()),
    csv: () => csvDons(donsFiltres())
  }
});

/* ====================================================================== */

/* Fiche d'un don : création, ou modification avec ?id=… */

/** Date réelle, comprise entre l'an 2000 et aujourd'hui. */
function dateDonValide(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const jour = new Date(date + 'T00:00:00');
  if (isNaN(jour)) return false;
  // Le 31 février devient le 3 mars : la date relue n'est plus la même, donc elle est refusée.
  if (dateTexte(jour).slice(0, 10) !== date) return false;
  return date >= '2000-01-01' && date <= aujourdhui();
}

page('donation', {
  role: 'admin',

  show(u) {
    const id = Number(get('id')) || 0;
    const row = trouver('donations', id);
    if (id && !row) {
      flash('Ce don n’existe plus.', false);
      return go('donations.html');
    }
    const { values, errors: err } = saisie();
    // ?donor=… choisit le donateur à l'avance.
    const donor = trouver('users', row ? row.user_id : get('donor'));
    // Valeurs de départ, puis celles du don existant (row), puis la dernière saisie (values)
    const v = {
      email: donor && donor.role === 'client' ? donor.email : '',
      category: Object.keys(cats())[0],
      amount: '',
      method: 'virement',
      status: 'accepte',
      message: '',
      ...row,
      date: row ? row.created_at.slice(0, 10) : aujourdhui(),
      ...values
    };
    return app(
      'donations',
      id ? 'Modifier un don' : 'Nouveau don',
      u,
      formHead(
        id ? `Don DON-${id}` : 'Nouveau don',
        id
          ? 'Le donateur est prévenu si le statut change.'
          : 'Enregistrez un don reçu au siège, par virement ou en main propre.',
        'donations.html',
        'Toutes les donations'
      ) +
        `
      <form method="post" data-aos="fade-up" class="card p-5 sm:p-8" novalidate>
        <div class="grid md:grid-cols-2 gap-5">
          ${input('Email du donateur', 'email', v.email, 'text', 'list="donor-list" data-donor-search autocomplete="off" placeholder="Tapez un nom ou un email"', err.email)}<datalist id="donor-list"></datalist>
          ${input('Montant ou valeur (DH)', 'amount', v.amount, 'number', 'min="1" step="1" inputmode="numeric"', err.amount)}
          ${choice('Type de don', 'category', catOptions(), v.category)}${choice('Remise', 'method', Object.entries(REMISES), v.method)}
          ${input('Date du don', 'date', v.date, 'date', `max="${aujourdhui()}"`, err.date)}${choice(
            'Statut',
            'status',
            [
              ['accepte', 'Accepté'],
              ['en_attente', 'En attente'],
              ['refuse', 'Refusé']
            ],
            v.status
          )}
          <div class="md:col-span-2">${textarea('Message (facultatif)', 'message', v.message, 'maxlength="500"')}</div>
        </div>${formButtons('donations.html')}</form>`
    );
  },

  send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const id = Number(get('id')) || 0;
    const err = {};
    const donor = db().users.find((x) => x.role === 'client' && x.email === v.email.toLowerCase());
    if (!donor) err.email = 'Aucun donateur avec cet email. Choisissez une proposition de la liste.';
    const amount = entier(v.amount, 1, 100000000);
    if (amount === null) err.amount = 'Indiquez un montant entier en dirhams.';
    if (!dateDonValide(v.date)) err.date = 'Indiquez une date valide, au plus tard aujourd’hui.';
    if (Object.keys(err).length) return refuser(v, err);

    const saved = changer(() => {
      const row = id ? trouver('donations', id) : null;
      if (id && !row) return 0;
      const status = ['accepte', 'refuse'].includes(v.status) ? v.status : 'en_attente';
      const changed = !row || row.status !== status;
      // L'heure d'origine est conservée quand le jour ne change pas.
      const memeJour = row && row.created_at.startsWith(v.date);
      const data = {
        user_id: donor.id,
        category: cats()[v.category] ? v.category : Object.keys(cats())[0],
        amount,
        method: REMISES[v.method] ? v.method : 'virement',
        message: v.message.slice(0, 500),
        status,
        created_at: memeJour ? row.created_at : v.date + dateTexte().slice(10)
      };
      // Statut changé : on note la date de la décision et l'administrateur qui l'a prise.
      if (status === 'en_attente') {
        data.decided_at = null;
        data.decided_by = null;
      } else if (changed) {
        data.decided_at = dateTexte();
        data.decided_by = u.id;
      }
      // Object.assign copie les nouvelles valeurs dans le don existant.
      let numero = id;
      if (row) Object.assign(row, data);
      else numero = ajouter('donations', data);
      if (changed && status !== 'en_attente') announce('don', numero, status === 'accepte');
      return numero;
    });
    if (!saved) flash('Ce don n’existe plus.', false);
    else flash(id ? `Le don DON-${id} est à jour.` : `Le don DON-${saved} est enregistré.`);
    go('donations.html');
  }
});
