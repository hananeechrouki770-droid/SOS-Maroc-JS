/* Liste des dons : recherche, filtres, export Excel et statistiques. */

/** Dons qui correspondent aux filtres de l'adresse, les plus récents en premier. */
function donsFiltres() {
  const q = get('q');
  const month = get('mois');
  const type = get('type');
  const status = get('status');
  // Copie de la liste : chaque filtre rempli enlève des lignes.
  let dons = db().donations.slice();

  // « DON-125 » ou « 125 » : recherche par référence. Un autre texte : recherche du donateur.
  let reference = q.toUpperCase();
  if (reference.startsWith('DON-')) reference = reference.slice(4);
  else if (reference.startsWith('DON')) reference = reference.slice(3);
  if (/^\d+$/.test(reference)) {
    dons = dons.filter((d) => d.id === Number(reference));
  } else if (q) {
    const recherche = simple(q);
    // trouves[id] vaut true pour chaque donateur qui correspond.
    const trouves = {};
    for (const u of db().users) {
      if (simple(u.name).includes(recherche) || simple(u.email).includes(recherche)) trouves[u.id] = true;
    }
    dons = dons.filter((d) => trouves[d.user_id]);
  }
  if (cats()[type]) dons = dons.filter((d) => d.category === type);
  if (/^\d{4}-\d{2}$/.test(month)) dons = dons.filter((d) => d.created_at.startsWith(month));
  if (STATUTS[status]) dons = dons.filter((d) => d.status === status);
  return dons.sort((a, b) => b.id - a.id);
}

/** Barre des statuts : une partie de couleur par statut, avec sa légende. parts : liste de [texte, nombre, couleur]. */
function barreStatuts(parts, total, y) {
  let barre = '';
  let legende = '';
  for (const part of parts) {
    const texte = part[0];
    const nombre = part[1];
    const couleur = part[2];
    let pourcentage = 0;
    if (total > 0) pourcentage = Math.round((nombre / total) * 100);
    if (nombre > 0) {
      barre += `<span class="h-full rounded-md" style="flex:${nombre};background:${couleur}"></span>`;
    }
    legende += `<li class="flex items-center gap-3 text-sm"><span class="w-3 h-3 rounded-[4px]" style="background:${couleur}"></span><span class="text-muted">${texte}</span><b class="tabular-nums">${n(nombre)}</b><span class="text-muted">(${pourcentage}%)</span></li>`;
  }
  return `<section data-aos="fade-up"><div class="card p-5 sm:p-7 grid lg:grid-cols-[auto_1fr] gap-x-12 gap-y-5 items-center">
    <div><h2 class="text-lg font-extrabold">Statut des dons</h2><p class="mt-1 text-sm text-muted">${n(total)} dons en ${y}</p></div>
    <div>
      <div class="flex gap-[3px] h-4" aria-hidden="true">${barre}</div>
    <ul class="mt-4 flex flex-wrap gap-x-8 gap-y-2">${legende}</ul></div>
  </div></section>`;
}

page('donations', {
  role: 'admin',

  show(u) {
    const y = statsYear();
    const d = chartData(y);

    // ----- Chiffres de l'année -----
    const donsAnnee = db().donations.filter((x) => annee(x) === y);
    const total = donsAnnee.length;
    const accepte = donsAnnee.filter((x) => x.status === 'accepte').length;
    const enAttente = donsAnnee.filter((x) => x.status === 'en_attente').length;
    const refuse = donsAnnee.filter((x) => x.status === 'refuse').length;
    const collecte = somme(d.amount);
    const evolution = growth(collecte, somme(d.amountPrev));
    let moyenne = 0;
    if (accepte > 0) moyenne = collecte / accepte;
    const chiffres = kpis([
      kpi('Total Donations', n(total), 'Dons reçus en ' + y, 'gift'),
      kpi('Total Collecté', dh(collecte), 'Dons acceptés en ' + y, 'wallet', evolution),
      kpi('Don moyen', dh(moyenne), 'Par don accepté', 'scale'),
      kpi('En attente', n(enAttente), 'Dons à valider', 'clock')
    ]);
    const parts = [
      ['Acceptés', accepte, BLEU],
      ['En attente', enAttente, '#69B9EC'],
      ['Refusés', refuse, '#A8D8F5']
    ];

    // ----- Bannière et boutons -----
    const boutons =
      btnLink('Ajouter un don', 'donation.html', 'btn--sun', 'plus') +
      btnLink('Dons à valider', 'donations.html?status=en_attente', 'btn--ghost') +
      btnExport('Exporter en Excel', 'excel', 'btn--ghost', 'sheet') +
      btnExport('Exporter en CSV', 'csv', 'btn--ghost', 'file-down');
    const sousTitre = 'Suivez chaque don, de la proposition à la validation.';
    const entetePage = banner('Donations', sousTitre, 'don-alimentaire.jpg', boutons);

    // ----- Filtres et tableau -----
    const types = [['', 'Tous les types']].concat(catOptions());
    const statuts = [
      ['', 'Tous les statuts'],
      ['en_attente', 'En attente'],
      ['accepte', 'Accepté'],
      ['refuse', 'Refusé']
    ];
    const listes =
      select('type', types, get('type'), 'Type') +
      select('status', statuts, get('status'), 'Statut') +
      `<label><span class="sr-only">Mois</span><input class="field font-semibold" type="month" name="mois" value="${e(get('mois'))}"></label>`;
    const registre = panel(
      'Registre des donations',
      'Les plus récentes en premier',
      filters('Référence ou donateur', listes),
      zoneListe()
    );

    // ----- Graphiques -----
    const graphique = chart('monthly', 'Donations mensuelles', 'Montants acceptés en ' + y, 'h-[440px]', '', 'xl:col-span-2');
    const repartition = breakdown(d, 'Dons acceptés en ' + y);
    const graphiques = `<section class="grid xl:grid-cols-3 gap-5 sm:gap-6">${graphique}${repartition}</section>`;

    const contenuPage = entetePage + chiffres + barreStatuts(parts, total, y) + registre + graphiques;
    return app('donations', 'Donations', u, contenuPage, d);
  },

  liste() {
    const dons = trier(donsFiltres(), {
      donateur: (d) => trouver('users', d.user_id).name,
      reference: (d) => d.id,
      type: (d) => cats()[d.category].name,
      montant: (d) => d.amount,
      date: (d) => d.created_at,
      statut: (d) => d.status
    });
    const p = paginer(dons);
    return tableauEtPages(donationsTable(p.rows, true), p, 'donations');
  },

  // Les fichiers respectent les filtres choisis.
  files: {
    excel() {
      return excelDons(donsFiltres());
    },
    csv() {
      return csvDons(donsFiltres(), 'donations-' + aujourdhui());
    }
  }
});

/* ====================================================================== */

/* Fiche d'un don : création, ou modification avec ?id=… */

/** Date réelle, comprise entre l'an 2000 et aujourd'hui. */
function dateDonValide(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const jour = new Date(date + 'T00:00:00');
  // Mois ou jour impossible, comme 2026-13-01
  if (isNaN(jour)) return false;
  // Le 31 février devient le 3 mars : la date relue n'est plus la même, donc elle est refusée.
  if (dateTexte(jour).slice(0, 10) !== date) return false;
  return date >= '2000-01-01' && date <= aujourdhui();
}

/** Donateur qui a cet email, ou undefined. */
function donateurParEmail(email) {
  return db().users.find((x) => x.role === 'client' && x.email === email.toLowerCase());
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

    // Textes et valeurs de départ d'un nouveau don
    let onglet = 'Nouveau don';
    let titreFiche = 'Nouveau don';
    let texte = 'Enregistrez un don reçu au siège, par virement ou en main propre.';
    // donation.html?donor=12 choisit le donateur à l'avance.
    let donor = trouver('users', get('donor'));
    let v = {
      email: '',
      category: Object.keys(cats())[0],
      amount: '',
      method: 'virement',
      status: 'accepte',
      message: '',
      date: aujourdhui()
    };
    // Don existant : ses valeurs remplacent celles de départ.
    if (row) {
      onglet = 'Modifier un don';
      titreFiche = 'Don DON-' + id;
      texte = 'Le donateur est prévenu si le statut change.';
      donor = trouver('users', row.user_id);
      v = fusionner(v, row);
      v.date = row.created_at.slice(0, 10);
    }
    if (donor && donor.role === 'client') v.email = donor.email;
    // Formulaire refusé : on remet la dernière saisie.
    const s = saisie();
    const err = s.errors;
    v = fusionner(v, s.values);

    const statuts = [
      ['accepte', 'Accepté'],
      ['en_attente', 'En attente'],
      ['refuse', 'Refusé']
    ];
    return app(
      'donations',
      onglet,
      u,
      formHead(titreFiche, texte, 'donations.html', 'Toutes les donations') +
        `
      <form method="post" data-aos="fade-up" class="card p-5 sm:p-8" novalidate>
        <div class="grid md:grid-cols-2 gap-5">
          ${input('Email du donateur', 'email', v.email, 'text', 'list="donor-list" data-donor-search autocomplete="off" placeholder="Tapez un nom ou un email"', err.email)}<datalist id="donor-list"></datalist>
          ${input('Montant ou valeur (DH)', 'amount', v.amount, 'number', 'min="1" step="1" inputmode="numeric"', err.amount)}
          ${choice('Type de don', 'category', catOptions(), v.category)}${choice('Remise', 'method', Object.entries(REMISES), v.method)}
          ${input('Date du don', 'date', v.date, 'date', `max="${aujourdhui()}"`, err.date)}${choice('Statut', 'status', statuts, v.status)}
          <div class="md:col-span-2">${textarea('Message (facultatif)', 'message', v.message, 'maxlength="500"')}</div>
        </div>${formButtons('donations.html')}</form>`
    );
  },

  verifier(v) {
    const err = {};
    if (!donateurParEmail(v.email)) err.email = 'Aucun donateur avec cet email. Choisissez une proposition de la liste.';
    if (entier(v.amount, 1, 100000000) === null) err.amount = 'Indiquez un montant entier en dirhams.';
    if (!dateDonValide(v.date)) err.date = 'Indiquez une date valide, au plus tard aujourd’hui.';
    return err;
  },

  send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const id = Number(get('id')) || 0;
    const err = PAGE.verifier(v);
    if (aDesErreurs(err)) return refuser(v, err);
    const donor = donateurParEmail(v.email);
    const amount = Number(v.amount);

    // Valeur inconnue dans le formulaire : on prend un choix par défaut.
    let category = v.category;
    if (!cats()[category]) category = Object.keys(cats())[0];
    let method = v.method;
    if (!REMISES[method]) method = 'virement';
    let status = v.status;
    if (status !== 'accepte' && status !== 'refuse') status = 'en_attente';

    const saved = changer(() => {
      let row = null;
      if (id) {
        row = trouver('donations', id);
        if (!row) return 0;
      }
      const changed = !row || row.status !== status;
      // L'heure d'origine est conservée quand le jour ne change pas.
      let date = v.date + dateTexte().slice(10);
      if (row && row.created_at.startsWith(v.date)) date = row.created_at;
      const data = {
        user_id: donor.id,
        category: category,
        amount: amount,
        method: method,
        message: v.message.slice(0, 500),
        status: status,
        created_at: date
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
    else if (id) flash(`Le don DON-${id} est à jour.`);
    else flash(`Le don DON-${saved} est enregistré.`);
    go('donations.html');
  }
});
