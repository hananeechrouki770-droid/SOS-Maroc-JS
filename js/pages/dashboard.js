/* Tableau de bord de l'administrateur. */

page({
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
