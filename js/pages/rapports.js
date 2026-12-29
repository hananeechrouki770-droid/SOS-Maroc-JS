/* Tableau de bord de l'administrateur. */

page('dashboard', {
  role: 'admin',

  show(u) {
    const { users, donations } = db();
    const y = statsYear();
    const d = chartData(y);
    const donors = users.filter(estClient).length;
    const joined = somme(d.newDonors);
    const gifts = somme(d.count);
    const sum = somme(d.amount);
    const waiting = users
      .filter((x) => x.role === 'client' && x.status === 'en_attente')
      .sort((a, b) => b.id - a.id);
    const recent = [...donations].sort((a, b) => b.id - a.id).slice(0, 6);
    const now = new Date();
    // Bouton Montant / Nombre du graphique mensuel (interface/charts.js)
    const unit =
      '<div class="segmented" role="group" aria-label="Unité du graphique"><button type="button" data-series="amount" aria-pressed="true">Montant</button><button type="button" data-series="count" aria-pressed="false">Nombre</button></div>';

    return app(
      'dashboard',
      'Dashboard',
      u,
      [
        banner(
          'Bienvenue dans votre espace SOS VILLAGES',
          'Ensemble, construisons un avenir meilleur pour chaque enfant.',
          'sos-ait-ourir-portail.jpg',
          btnLink('Voir les demandes', 'notifications.html', 'btn--sun') +
            btnLink(
              'Statistiques du mois',
              `reports.html?mois=${now.getMonth() + 1}&annee=${now.getFullYear()}`,
              'btn--ghost'
            ),
          'center 55%'
        ),
        kpis(
          kpi(
            'Total Donateurs',
            n(donors),
            `${n(joined)} nouveaux en ${y}`,
            'heart-handshake',
            growth(donors, donors - joined)
          ),
          kpi(
            'Total Donations',
            n(gifts),
            `Dons reçus en ${y}`,
            'gift',
            growth(gifts, donations.filter((x) => annee(x) === y - 1).length)
          ),
          kpi('Total Collecté', dh(sum), `Dons acceptés en ${y}`, 'wallet', growth(sum, somme(d.amountPrev))),
          kpi(
            'En attente',
            n(donations.filter((x) => x.status === 'en_attente').length),
            'Dons à valider',
            'clock'
          )
        ),
        // Comptes à valider : affiché seulement s'il y en a
        waiting.length
          ? `<section data-aos="fade-up" class="card card--new p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 class="text-lg font-extrabold">Nouveaux donateurs à valider</h2>
            <p class="mt-1 text-sm text-muted">${n(waiting.length)} compte${waiting.length > 1 ? 's' : ''} en attente</p>
          </div>${btnLink('Tous les comptes', 'donors.html?status=en_attente', 'btn--line')}
        </div>
        <ul class="divide-y divide-line">${waiting
          .slice(0, 4)
          .map(
            (a) =>
              `<li class="flex flex-wrap items-center justify-between gap-4 py-3.5">${person(a.name, `${a.city}, ${ago(a.created_at).toLowerCase()}`)}${decide('compte', a.id, a.name)}</li>`
          )
          .join('')}</ul>
      </section>`
          : '',
        `<section class="grid xl:grid-cols-3 gap-5 sm:gap-6">${chart('monthly', 'Donations mensuelles', `Mois par mois en ${y}`, 'h-[440px]', unit, 'xl:col-span-2')}${breakdown(d, `Dons acceptés en ${y}`)}</section>`,
        `<section class="grid lg:grid-cols-2 gap-5 sm:gap-6">${chart('annual', 'Donations annuelles', 'Montants acceptés, en dirhams', 'h-[260px]')}${chart('donorGrowth', 'Croissance des donateurs', `Total des inscrits en ${y}`, 'h-[260px]')}</section>`,
        panel(
          'Dernières donations',
          'Acceptez ou refusez directement ici',
          btnLink('Toutes les donations', 'donations.html', 'btn--line'),
          donationsTable(recent)
        )
      ].join(''),
      { intro: true, data: d }
    );
  }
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

/** Rapport d'un mois, comparé au mois précédent. */
function rapportMois(y, m, now) {
  // Mois précédent : avant janvier vient décembre de l'année d'avant.
  let py = y;
  let pm = m - 1;
  if (m === 1) {
    py = y - 1;
    pm = 12;
  }
  const was = monthData(py, pm);
  const name = `${MOIS[m - 1]} ${y}`.toLowerCase();
  const vs = ' en ' + MOIS[pm - 1].toLowerCase();
  const top = now.top
    .map(
      (x) =>
        `<li class="flex items-center justify-between gap-4 py-3.5"><a class="min-w-0 overflow-hidden rounded-xl hover:opacity-80" href="donor.html?id=${x.id}">${person(x.name, x.email)}</a><span class="text-end whitespace-nowrap"><b class="block tabular-nums">${dh(x.v)}</b><span class="text-sm text-muted">${x.c}${x.c > 1 ? ' dons' : ' don'}</span></span></li>`
    )
    .join('');
  return [
    kpis(
      kpi('Collecté', dh(now.amount), dh(was.amount) + vs, 'wallet', growth(now.amount, was.amount)),
      kpi(
        'Dons reçus',
        n(now.received),
        `${n(now.accepted)} acceptés, ${n(now.pending)} en attente`,
        'gift',
        growth(now.received, was.received)
      ),
      kpi('Don moyen', dh(now.average), dh(was.average) + vs, 'scale', growth(now.average, was.average)),
      kpi(
        'Nouveaux donateurs',
        n(now.newDonors),
        n(was.newDonors) + vs,
        'user-plus',
        growth(now.newDonors, was.newDonors)
      )
    ),
    chart('daily', 'Entrées jour par jour', `Dons acceptés en ${name}, en dirhams`, 'h-[320px]'),
    `<section class="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">${breakdown(now, 'Dons acceptés en ' + name)}
      <article data-aos="fade-up" class="min-w-0 card p-5 sm:p-7">
        <h2 class="text-lg font-extrabold">Donateurs les plus généreux</h2>
        <p class="mt-1 mb-3 text-sm text-muted">Pendant ce mois</p>${top ? `<ul class="divide-y divide-line">${top}</ul>` : emptyState('heart', 'Aucun don accepté pendant ce mois.')}
      </article>
    </section>`,
    `<div class="no-print">${btnLink('Voir tous les dons du mois', `donations.html?mois=${y}-${deux(m)}`, 'btn--line')}</div>`
  ].join('');
}

/** Rapport de l'année : chiffres, graphiques et tableau des douze mois. */
function rapportAnnee(y, d) {
  const sum = somme(d.amount);
  const prev = somme(d.amountPrev);
  // Position du mois le plus fort : 0 pour janvier
  const best = d.amount.indexOf(Math.max(...d.amount));
  const legend = `<ul class="flex gap-5 text-sm font-semibold">
    <li class="flex items-center gap-2"><span class="w-6 border-t-[3px] border-brand"></span>${y}</li>
    <li class="flex items-center gap-2"><span class="w-6 border-t-[3px] border-dashed border-brand-sky"></span>${y - 1}</li>
  </ul>`;
  const lines = MOIS.map(
    (name, i) => `<tr>
    <td class="lead font-bold">${name}</td>
    <td data-label="Dons reçus" class="num">${n(d.count[i])}</td>
    <td data-label="Collecté en ${y}" class="num font-extrabold">${dh(d.amount[i])}</td>
    <td data-label="Collecté en ${y - 1}" class="num text-muted">${dh(d.amountPrev[i])}</td>
    <td data-label="Nouveaux donateurs" class="num">${n(d.newDonors[i])}</td>
    <td data-label="Détail" class="num"><a class="font-bold link" href="reports.html?annee=${y}&amp;mois=${i + 1}" aria-label="Détail de ${name} ${y}">Voir le mois</a></td>
  </tr>`
  ).join('');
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
  return [
    kpis(
      kpi(`Collecté en ${y}`, dh(sum), `${dh(prev)} en ${y - 1}`, 'wallet', growth(sum, prev)),
      kpi('Donations', n(somme(d.count)), 'Reçues dans l’année', 'gift'),
      kpi('Donateurs', n(d.donors[11]), `${n(somme(d.newDonors))} nouveaux`, 'heart-handshake'),
      kpi('Meilleur mois', sum ? MOIS[best] : 'Aucun', `${dh(d.amount[best])} collectés`, 'trophy')
    ),
    `<section class="grid xl:grid-cols-3 gap-5 sm:gap-6">${chart('compare', 'Entrées par mois', `${y} comparé à ${y - 1}`, 'h-[330px]', legend, 'xl:col-span-2')}${chart('annual', 'Entrées par année', 'Montants acceptés, en dirhams', 'h-[330px]')}</section>`,
    panel('Statistiques mensuelles', 'Les dons comptent dans le mois où ils ont été faits', '', table),
    `<section id="repartition" class="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">${breakdown(d, `Dons acceptés en ${y}`)}${chart('cities', 'Donateurs par ville', 'Les villes les plus engagées', 'h-[430px]')}</section>`
  ].join('');
}

page('reports', {
  role: 'admin',

  show(u) {
    const { years, y, m } = periode();
    const d = chartData(y);
    const now = m ? monthData(y, m) : null;
    const short = [
      'Janv.',
      'Févr.',
      'Mars',
      'Avril',
      'Mai',
      'Juin',
      'Juil.',
      'Août',
      'Sept.',
      'Oct.',
      'Nov.',
      'Déc.'
    ];
    return app(
      'reports',
      'Rapports',
      u,
      `
      <div data-enter class="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight">${m ? `${MOIS[m - 1]} ${y}` : `Année ${y}`}</h1>
          <p class="mt-2 text-muted">${m ? 'Tout ce qui est entré pendant ce mois.' : 'Choisissez un mois pour voir son détail.'}</p>
        </div>
        <div class="flex flex-wrap gap-3 no-print">${btnExport('Rapport Word', 'word', 'btn--primary', 'file-text')}${btnExport('Exporter en Excel', 'excel', 'btn--primary', 'sheet')}${btnExport('Exporter en CSV', 'csv', 'btn--primary', 'file-down')}<button type="button" class="btn btn--line" data-print>${ic('printer')}Imprimer</button></div>
      </div>
      <nav data-enter class="card p-3 sm:p-4 flex flex-wrap items-center gap-3 no-print" aria-label="Période">
        <form method="get">${m ? `<input type="hidden" name="mois" value="${m}">` : ''}<label><span class="sr-only">Année</span><select class="field font-bold !w-auto" name="annee" data-autosubmit>${years.map((x) => `<option${x === y ? ' selected' : ''}>${x}</option>`).join('')}</select></label></form>
        <div class="months"><a href="reports.html?annee=${y}"${m ? '' : ' aria-current="page"'}>Toute l’année</a>${MOIS.map((name, i) => `<a href="reports.html?annee=${y}&amp;mois=${i + 1}"${i + 1 === m ? ' aria-current="page"' : ''} aria-label="${name}">${short[i]}</a>`).join('')}</div>
      </nav>
      ${m ? rapportMois(y, m, now) : rapportAnnee(y, d)}`,
      { data: { ...d, ...now } }
    );
  },

  // Les fichiers concernent la période affichée. Le CSV contient la liste des dons.
  files: {
    word: () => {
      const { y, m } = periode();
      return rapportWord(y, m, user().name);
    },
    excel: () => {
      const { y, m } = periode();
      return rapportExcel(y, m);
    },
    csv: () => {
      const { y, m } = periode();
      const r = rapport(y, m);
      return csvDons(donsEntre(r.from, r.to), r.file);
    }
  }
});
