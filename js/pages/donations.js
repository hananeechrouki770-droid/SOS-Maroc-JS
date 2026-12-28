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

page({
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
            btnExport('Exporter en Excel', 'excel', 'btn--ghost', 'sheet')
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

  // Le fichier Excel respecte les filtres choisis.
  files: { excel: () => excelDons(donsFiltres()) }
});
