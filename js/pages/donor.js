/* Fiche d'un donateur : création, ou modification avec ?id=… */

page({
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
