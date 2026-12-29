/* Tableau de bord de l'administrateur. */

/** Comptes à valider (4 au maximum). Rien n'est affiché s'il n'y en a pas. */
function comptesAValider() {
  const attente = db().users.filter((x) => x.role === 'client' && x.status === 'en_attente');
  if (attente.length === 0) return '';
  attente.sort((a, b) => b.id - a.id);

  let liste = '';
  for (const u of attente.slice(0, 4)) {
    const detail = u.city + ', ' + ago(u.created_at).toLowerCase();
    liste += `<li class="flex flex-wrap items-center justify-between gap-4 py-3.5">${person(u.name, detail)}${decide('compte', u.id, u.name)}</li>`;
  }
  let mot = 'compte';
  if (attente.length > 1) mot = 'comptes';
  return `<section data-aos="fade-up" class="card card--new p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 class="text-lg font-extrabold">Nouveaux donateurs à valider</h2>
            <p class="mt-1 text-sm text-muted">${n(attente.length)} ${mot} en attente</p>
          </div>${btnLink('Tous les comptes', 'donors.html?status=en_attente', 'btn--line')}
        </div>
        <ul class="divide-y divide-line">${liste}</ul>
      </section>`;
}

/** Partie « Analyse des dons » : deux filtres et trois graphiques (interface/charts.js). */
function analyseDons() {
  const periodes = [
    ['annee', 'Année'],
    ['mois', 'Mois'],
    ['semaine', 'Semaine'],
    ['jour', 'Jour']
  ];
  const types = [['', 'Tous les types']].concat(catOptions());
  return `<section data-aos="fade-up" class="card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-lg font-extrabold">Analyse des dons</h2>
        <p class="mt-1 text-sm text-muted" data-analyse-texte>${texteAnalyse(analyserDons('annee', ''))}</p>
      </div>
      <form data-analyse class="flex flex-wrap gap-3">${select('periode', periodes, 'annee', 'Période')}${select('type', types, '', 'Type')}</form>
    </section>
    <section class="grid lg:grid-cols-3 gap-5 sm:gap-6">
      ${chart('statuts', 'Statut des dons', 'Acceptés, en attente ou refusés')}
      ${chart('remises', 'Remise des dons', 'Comment les dons sont donnés')}
      ${chart('jours', 'Jours de la semaine', 'Nombre de dons par jour')}
    </section>`;
}

/** Total collecté en euros. Le taux du jour vient d'une API publique, lue avec fetch(). */
async function afficherEuros() {
  const zone = document.querySelector('[data-euros]');
  const total = somme(CHIFFRES.amount);
  try {
    const reponse = await fetch('https://open.er-api.com/v6/latest/MAD');
    if (!reponse.ok) throw new Error('Réponse ' + reponse.status);
    const donnees = await reponse.json();
    zone.textContent = n(total * donnees.rates.EUR) + ' €';
  } catch (erreur) {
    // Pas de connexion Internet, ou API en panne : le site continue de fonctionner.
    zone.textContent = t('Indisponible');
  }
}

page('dashboard', {
  role: 'admin',

  show(u) {
    const dons = db().donations;
    const y = statsYear();
    const d = chartData(y);

    // ----- Bannière -----
    const date = new Date();
    const adresseMois = `reports.html?mois=${date.getMonth() + 1}&annee=${date.getFullYear()}`;
    const boutons =
      btnLink('Voir les demandes', 'notifications.html', 'btn--sun') +
      btnLink('Statistiques du mois', adresseMois, 'btn--ghost');
    const entetePage = banner(
      'Bienvenue dans votre espace SOS VILLAGES',
      'Ensemble, construisons un avenir meilleur pour chaque enfant.',
      'sos-ait-ourir-portail.jpg',
      boutons,
      'center 55%'
    );

    // ----- Chiffres : nombre, puis évolution par rapport à l'année d'avant -----
    const donateurs = db().users.filter(estClient).length;
    const nouveaux = somme(d.newDonors);
    const recus = somme(d.count);
    const recusAvant = dons.filter((x) => annee(x) === y - 1).length;
    const collecte = somme(d.amount);
    const collecteAvant = somme(d.amountPrev);
    const enAttente = dons.filter((x) => x.status === 'en_attente').length;
    const acceptes = dons.filter((x) => x.status === 'accepte' && annee(x) === y).length;
    let moyenne = 0;
    if (acceptes > 0) moyenne = collecte / acceptes;
    const chiffres = kpis([
      kpi(
        'Total Donateurs',
        n(donateurs),
        `${n(nouveaux)} nouveaux en ${y}`,
        'heart-handshake',
        growth(donateurs, donateurs - nouveaux)
      ),
      kpi('Total Donations', n(recus), 'Dons reçus en ' + y, 'gift', growth(recus, recusAvant)),
      kpi('Total Collecté', dh(collecte), 'Dons acceptés en ' + y, 'wallet', growth(collecte, collecteAvant)),
      kpi('En attente', n(enAttente), 'Dons à valider', 'clock'),
      kpi('Don moyen', dh(moyenne), 'Par don accepté', 'scale'),
      kpi('Types de dons', n(db().categories.length), 'Proposés aux donateurs', 'shapes'),
      kpi('Villages', n(db().villages.length), 'Dans tout le Maroc', 'map-pin'),
      kpi('Collecté en euros', '<span data-euros>…</span>', 'Taux : ExchangeRate-API', 'euro')
    ]);

    // ----- Graphiques -----
    // Bouton Montant / Nombre du graphique mensuel (interface/charts.js)
    const unite =
      '<div class="segmented" role="group" aria-label="Unité du graphique"><button type="button" data-series="amount" aria-pressed="true">Montant</button><button type="button" data-series="count" aria-pressed="false">Nombre</button></div>';
    const parMoisGraphique = chart(
      'monthly',
      'Donations mensuelles',
      'Mois par mois en ' + y,
      'h-[440px]',
      unite,
      'xl:col-span-2'
    );
    const repartition = breakdown(d, 'Dons acceptés en ' + y);
    const parAnnee = chart('annual', 'Donations annuelles', 'Montants acceptés, en dirhams', 'h-[260px]');
    const croissance = chart(
      'donorGrowth',
      'Croissance des donateurs',
      'Total des inscrits en ' + y,
      'h-[260px]'
    );

    // ----- Les 6 derniers dons -----
    const recents = dons.slice().sort((a, b) => b.id - a.id);
    const derniers = panel(
      'Dernières donations',
      'Acceptez ou refusez directement ici',
      btnLink('Toutes les donations', 'donations.html', 'btn--line'),
      donationsTable(recents.slice(0, 6))
    );

    const contenuPage =
      entetePage +
      chiffres +
      comptesAValider() +
      `<section class="grid xl:grid-cols-3 gap-5 sm:gap-6">${parMoisGraphique}${repartition}</section>` +
      `<section class="grid lg:grid-cols-2 gap-5 sm:gap-6">${parAnnee}${croissance}</section>` +
      analyseDons() +
      derniers;
    return app('dashboard', 'Dashboard', u, contenuPage, d, true);
  },

  apres: afficherEuros
});

/* ====================================================================== */

/* Rapports : l'année entière, ou un mois avec ?annee=…&mois=… */

/** Période choisie dans l'adresse. mois = 0 : toute l'année. */
function periode() {
  // Chaque année une seule fois, la plus récente en premier
  const years = [];
  for (const don of db().donations) {
    if (!years.includes(annee(don))) years.push(annee(don));
  }
  years.sort((a, b) => b - a);
  if (!years.length) years.push(new Date().getFullYear());

  // Une année ou un mois impossible dans l'adresse est ignoré.
  let y = Number(get('annee'));
  let m = Math.floor(Number(get('mois')));
  if (!years.includes(y)) y = years[0];
  if (!(m >= 1 && m <= 12)) m = 0;
  return { years: years, y: y, m: m };
}

/** Donateurs les plus généreux du mois. */
function listeMeilleurs(donateurs) {
  if (donateurs.length === 0) return emptyState('heart', 'Aucun don accepté pendant ce mois.');
  let liste = '';
  for (const x of donateurs) {
    let mot = ' don';
    if (x.c > 1) mot = ' dons';
    liste += `<li class="flex items-center justify-between gap-4 py-3.5"><a class="min-w-0 overflow-hidden rounded-xl hover:opacity-80" href="donor.html?id=${x.id}">${person(x.name, x.email)}</a><span class="text-end whitespace-nowrap"><b class="block tabular-nums">${dh(x.v)}</b><span class="text-sm text-muted">${x.c}${mot}</span></span></li>`;
  }
  return `<ul class="divide-y divide-line">${liste}</ul>`;
}

/** Rapport d'un mois, comparé au mois précédent. now : chiffres du mois. */
function rapportMois(y, m, now) {
  // Mois précédent : avant janvier vient décembre de l'année d'avant.
  let anneeAvant = y;
  let moisAvant = m - 1;
  if (m === 1) {
    anneeAvant = y - 1;
    moisAvant = 12;
  }
  const was = monthData(anneeAvant, moisAvant);
  const name = MOIS[m - 1].toLowerCase() + ' ' + y;
  const vs = ' en ' + MOIS[moisAvant - 1].toLowerCase();

  const detailDons = `${n(now.accepted)} acceptés, ${n(now.pending)} en attente`;
  const chiffres = kpis([
    kpi('Collecté', dh(now.amount), dh(was.amount) + vs, 'wallet', growth(now.amount, was.amount)),
    kpi('Dons reçus', n(now.received), detailDons, 'gift', growth(now.received, was.received)),
    kpi('Don moyen', dh(now.average), dh(was.average) + vs, 'scale', growth(now.average, was.average)),
    kpi(
      'Nouveaux donateurs',
      n(now.newDonors),
      n(was.newDonors) + vs,
      'user-plus',
      growth(now.newDonors, was.newDonors)
    )
  ]);
  const parJour = chart('daily', 'Entrées jour par jour', `Dons acceptés en ${name}, en dirhams`, 'h-[320px]');
  const details = `<section class="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">${breakdown(now, 'Dons acceptés en ' + name)}
      <article data-aos="fade-up" class="min-w-0 card p-5 sm:p-7">
        <h2 class="text-lg font-extrabold">Donateurs les plus généreux</h2>
        <p class="mt-1 mb-3 text-sm text-muted">Pendant ce mois</p>${listeMeilleurs(now.top)}
      </article>
    </section>`;
  const lien = btnLink('Voir tous les dons du mois', `donations.html?mois=${y}-${deux(m)}`, 'btn--line');
  return chiffres + parJour + details + `<div class="no-print">${lien}</div>`;
}

/** Rapport de l'année : chiffres, graphiques et tableau des douze mois. */
function rapportAnnee(y, d) {
  const sum = somme(d.amount);
  const prev = somme(d.amountPrev);
  // Position du mois le plus fort : 0 pour janvier
  let best = 0;
  for (let i = 1; i < 12; i++) {
    if (d.amount[i] > d.amount[best]) best = i;
  }
  let nomDuMeilleur = 'Aucun';
  if (sum > 0) nomDuMeilleur = MOIS[best];
  const legend = `<ul class="flex gap-5 text-sm font-semibold">
    <li class="flex items-center gap-2"><span class="w-6 border-t-[3px] border-brand"></span>${y}</li>
    <li class="flex items-center gap-2"><span class="w-6 border-t-[3px] border-dashed border-brand-sky"></span>${y - 1}</li>
  </ul>`;
  let lines = '';
  for (let i = 0; i < 12; i++) {
    lines += `<tr>
    <td class="lead font-bold">${MOIS[i]}</td>
    <td data-label="Dons reçus" class="num">${n(d.count[i])}</td>
    <td data-label="Collecté en ${y}" class="num font-extrabold">${dh(d.amount[i])}</td>
    <td data-label="Collecté en ${y - 1}" class="num text-muted">${dh(d.amountPrev[i])}</td>
    <td data-label="Nouveaux donateurs" class="num">${n(d.newDonors[i])}</td>
    <td data-label="Détail" class="num"><a class="font-bold link" href="reports.html?annee=${y}&amp;mois=${i + 1}" aria-label="Détail de ${MOIS[i]} ${y}">Voir le mois</a></td>
  </tr>`;
  }
  const table = `<table class="table table--stack">
    <thead>
      <tr>
        <th scope="col">Mois</th>
        <th scope="col" class="num">Dons reçus</th>
        <th scope="col" class="num">Collecté en ${y}</th>
        <th scope="col" class="num">Collecté en ${y - 1}</th>
        <th scope="col" class="num">Nouveaux donateurs</th>
        <th scope="col" class="num">Détail</th>
      </tr>
    </thead>
    <tbody>${lines}</tbody>
    <tfoot>
      <tr>
        <td class="lead font-extrabold">Total</td>
        <td data-label="Dons reçus" class="num font-extrabold">${n(somme(d.count))}</td>
        <td data-label="Collecté en ${y}" class="num font-extrabold">${dh(sum)}</td>
        <td data-label="Collecté en ${y - 1}" class="num font-extrabold">${dh(prev)}</td>
        <td data-label="Nouveaux donateurs" class="num font-extrabold">${n(somme(d.newDonors))}</td>
        <td></td>
      </tr>
    </tfoot></table>`;
  const chiffres = kpis([
    kpi('Collecté en ' + y, dh(sum), `${dh(prev)} en ${y - 1}`, 'wallet', growth(sum, prev)),
    kpi('Donations', n(somme(d.count)), 'Reçues dans l’année', 'gift'),
    kpi('Donateurs', n(d.donors[11]), `${n(somme(d.newDonors))} nouveaux`, 'heart-handshake'),
    kpi('Meilleur mois', nomDuMeilleur, `${dh(d.amount[best])} collectés`, 'trophy')
  ]);
  const comparaison = chart(
    'compare',
    'Entrées par mois',
    `${y} comparé à ${y - 1}`,
    'h-[330px]',
    legend,
    'xl:col-span-2'
  );
  const parAnnee = chart('annual', 'Entrées par année', 'Montants acceptés, en dirhams', 'h-[330px]');
  const statistiques = panel(
    'Statistiques mensuelles',
    'Les dons comptent dans le mois où ils ont été faits',
    '',
    table
  );
  const repartition = breakdown(d, 'Dons acceptés en ' + y);
  const villes = chart('cities', 'Donateurs par ville', 'Les villes les plus engagées', 'h-[430px]');
  return (
    chiffres +
    `<section class="grid xl:grid-cols-3 gap-5 sm:gap-6">${comparaison}${parAnnee}</section>` +
    statistiques +
    `<section id="repartition" class="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">${repartition}${villes}</section>`
  );
}

/** Liste des années et liens des douze mois. */
function choixPeriode(years, y, m) {
  const short = ['Janv.', 'Févr.', 'Mars', 'Avril', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
  let annees = '';
  for (const x of years) {
    let selected = '';
    if (x === y) selected = ' selected';
    annees += `<option${selected}>${x}</option>`;
  }

  // Quand on change l'année, le mois choisi est gardé.
  let moisCache = '';
  let touteLAnnee = ' aria-current="page"';
  if (m > 0) {
    moisCache = `<input type="hidden" name="mois" value="${m}">`;
    touteLAnnee = '';
  }

  let liens = `<a href="reports.html?annee=${y}"${touteLAnnee}>Toute l’année</a>`;
  for (let i = 1; i <= 12; i++) {
    let actuel = '';
    if (i === m) actuel = ' aria-current="page"';
    liens += `<a href="reports.html?annee=${y}&amp;mois=${i}"${actuel} aria-label="${MOIS[i - 1]}">${short[i - 1]}</a>`;
  }
  return `<nav data-enter class="card p-3 sm:p-4 flex flex-wrap items-center gap-3 no-print" aria-label="Période">
        <form method="get">${moisCache}<label><span class="sr-only">Année</span><select class="field font-bold !w-auto" name="annee" data-autosubmit>${annees}</select></label></form>
        <div class="months">${liens}</div>
      </nav>`;
}

page('reports', {
  role: 'admin',

  show(u) {
    const p = periode();
    const y = p.y;
    const m = p.m;
    const d = chartData(y);

    // Toute l'année, ou un seul mois si m est entre 1 et 12
    let titreRapport = 'Année ' + y;
    let texte = 'Choisissez un mois pour voir son détail.';
    let rapportHtml = '';
    let chiffres = d;
    if (m > 0) {
      const now = monthData(y, m);
      titreRapport = MOIS[m - 1] + ' ' + y;
      texte = 'Tout ce qui est entré pendant ce mois.';
      rapportHtml = rapportMois(y, m, now);
      chiffres = fusionner(d, now);
    } else {
      rapportHtml = rapportAnnee(y, d);
    }

    const boutons =
      btnExport('Rapport Word', 'word', 'btn--primary', 'file-text') +
      btnExport('Exporter en Excel', 'excel', 'btn--primary', 'sheet') +
      btnExport('Exporter en CSV', 'csv', 'btn--primary', 'file-down') +
      `<button type="button" class="btn btn--line" data-print>${ic('printer')}Imprimer</button>`;
    return app(
      'reports',
      'Rapports',
      u,
      `
      <div data-enter class="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight">${titreRapport}</h1>
          <p class="mt-2 text-muted">${texte}</p>
        </div>
        <div class="flex flex-wrap gap-3 no-print">${boutons}</div>
      </div>
      ${choixPeriode(p.years, y, m)}
      ${rapportHtml}`,
      chiffres
    );
  },

  // Les fichiers concernent la période affichée. Le CSV contient la liste des dons.
  files: {
    word() {
      const p = periode();
      return rapportWord(p.y, p.m, user().name);
    },
    excel() {
      const p = periode();
      return rapportExcel(p.y, p.m);
    },
    csv() {
      const p = periode();
      const r = rapport(p.y, p.m);
      return csvDons(donsEntre(r.from, r.to), r.file);
    }
  }
});
