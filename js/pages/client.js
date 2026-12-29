/* Espace donateur : faire un don, le modifier ou l'annuler, et suivre ses dons. */

/** Le don en attente choisi avec ?don=…, s'il appartient bien au donateur. */
function donModifiable(u, id) {
  const d = trouver('donations', id);
  if (!d || d.user_id !== u.id || d.status !== 'en_attente') return null;
  return d;
}

/** Texte de la notification envoyée aux administrateurs. */
function texteDon(u, amount, category) {
  return `${u.name} propose un don de ${dh(amount)} (${cats()[category].name}).`;
}

/** Compte pas encore accepté : les étapes, sans formulaire de don. */
function enValidation() {
  const steps = [
    ['circle-check', 'Compte créé', 'Vos informations sont enregistrées.'],
    ['clock', 'Validation', 'L’équipe étudie votre demande.'],
    ['heart', 'Premier don', 'Vous choisissez comment aider.']
  ];
  return `<section data-aos="fade-up" class="card p-6 sm:p-10">
    <h2 class="text-2xl font-extrabold">Votre compte est en cours de validation</h2>
    <p class="mt-2 max-w-xl text-muted leading-relaxed">Un administrateur a reçu votre demande. Dès qu’il l’accepte, vous recevez une notification ici et vous pouvez faire votre premier don.</p>
    <ol class="mt-8 grid md:grid-cols-3 gap-4">${steps
      .map(
        ([icon, title, text]) => `<li class="flex gap-4 p-5 rounded-2xl bg-mist">${house(icon)}
        <div><b class="block">${title}</b><span class="text-sm text-muted">${text}</span></div>
      </li>`
      )
      .join('')}
    </ol>
  </section>`;
}

/** Formulaire d'un nouveau don, ou d'un don à modifier. */
function formulaireDon(edit) {
  const types = cats(true);
  // Le type du don à modifier reste proposé, même s'il est masqué depuis.
  if (edit && !types[edit.category]) types[edit.category] = cats()[edit.category];
  // Le choix fait sur l'accueil remplit le formulaire à l'avance.
  const intent = JSON.parse(sessionStorage.getItem('intent') || '{}');
  const { values, errors: err } = saisie();
  // Valeurs de départ, puis celles du don à modifier (edit), puis la dernière saisie (values)
  const v = {
    category: intent.category,
    amount: intent.amount,
    method: 'virement',
    message: '',
    ...edit,
    ...values
  };
  if (!types[v.category]) v.category = Object.keys(types)[0];
  return `<section id="don" data-aos="fade-up" class="card p-5 sm:p-8">
    <h2 class="text-2xl font-extrabold">${edit ? 'Modifier le don DON-' + edit.id : 'Faire un don'}</h2><p class="mt-1 text-muted">Que souhaitez-vous offrir ?</p>
    <form method="post" class="mt-6">
      <fieldset><legend class="sr-only">Type de don</legend><div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        ${Object.values(types)
          .map(
            (c) =>
              `<label class="choice"><input type="radio" name="category" value="${c.code}" class="sr-only"${v.category === c.code ? ' checked' : ''}><img src="${photo(c.image)}" alt="" loading="lazy"><span>${e(c.name)}</span>${ic('circle-check', 'choice__tick')}</label>`
          )
          .join('')}
      </div></fieldset>
      <div class="mt-6 grid md:grid-cols-2 gap-5">
        ${input('Montant ou valeur estimée (DH)', 'amount', v.amount, 'number', 'required min="10" max="1000000" step="1" inputmode="numeric" placeholder="500"', err.amount)}
        ${choice('Remise du don', 'method', Object.entries(REMISES), v.method)}
        <div class="md:col-span-2">${textarea('Message (facultatif)', 'message', v.message, 'maxlength="500" placeholder="Décrivez votre don : quantité, âge des enfants, état…"', err.message)}</div>
      </div>
      <div class="mt-6 flex flex-wrap items-center gap-5"><button class="btn btn--primary !min-h-[52px] !px-7">${ic('heart')}${edit ? 'Enregistrer' : 'Envoyer mon don'}</button>${edit ? '<a class="btn btn--line !min-h-[52px]" href="client.html">Retour</a>' : ''}
        <p class="text-sm text-muted max-w-md">Rien n’est prélevé en ligne. L’équipe valide votre don, puis vous contacte pour la remise.</p>
      </div>
    </form>
  </section>`;
}

/** Historique des dons. Modifier et annuler n'apparaissent que pour un don en attente. */
function mesDons(dons) {
  const p = paginer(dons);
  const tools = (d) =>
    d.status !== 'en_attente'
      ? ''
      : `<span class="inline-flex gap-2"><a class="icon-btn icon-btn--sm" href="client.html?don=${d.id}#don" aria-label="Modifier DON-${d.id}" title="Modifier">${ic('pencil')}</a>
  <form method="post" data-confirm="Annuler le don DON-${d.id} ?" data-confirm-ok="Annuler le don"><input type="hidden" name="annuler" value="${d.id}"><button class="icon-btn icon-btn--sm icon-btn--danger" aria-label="Annuler DON-${d.id}" title="Annuler">${ic('trash-2')}</button></form></span>`;
  const table = `<table class="table table--stack">
    <thead>
      <tr>
        <th scope="col">Type de don</th>
        <th scope="col">Référence</th>
        <th scope="col" class="num">Montant</th>
        <th scope="col">Date</th>
        <th scope="col">Statut</th>
        <th scope="col" class="num">Actions</th>
      </tr>
    </thead>
    <tbody>
    ${p.rows
      .map(
        (d) => `<tr>
      <td class="lead">${catPill(d.category)}</td>
      <td data-label="Référence" class="font-semibold">DON-${d.id}</td>
      <td data-label="Montant" class="num font-extrabold">${dh(d.amount)}</td>
      <td data-label="Date" class="text-muted">${fdate(d.created_at)}</td>
      <td data-label="Statut">${badge(d.status)}</td>
      <td data-label="Actions" class="num">${tools(d)}</td>
    </tr>`
      )
      .join('')}</tbody></table>`;
  return `<div id="mes-dons" class="scroll-mt-24">${panel('Mes dons', 'L’historique de vos gestes', '', dons.length ? table : emptyState('gift', 'Votre premier don apparaîtra ici.'), dons.length ? pager(p, 'donations', '#mes-dons') : '')}</div>`;
}

page('client', {
  role: 'client',

  show(u) {
    const active = u.status === 'actif';
    const edit = active && get('don') ? donModifiable(u, get('don')) : null;
    if (get('don') && !edit) {
      flash('Ce don n’est plus modifiable.', false);
      return go('client.html');
    }
    const hello = banner(
      'Bonjour ' + e(u.name.split(' ')[0]),
      active ? 'Merci d’être aux côtés des enfants.' : 'Votre compte attend la validation de l’équipe.',
      'enfants.jpg',
      active ? btnLink('Faire un don', '#don', 'btn--sun', 'arrow-down') : '',
      'center 35%'
    );
    if (!active) return app('client', 'Mon espace', u, hello + enValidation());

    const dons = db()
      .donations.filter((d) => d.user_id === u.id)
      .sort((a, b) => b.id - a.id);
    const accepted = dons.filter((d) => d.status === 'accepte');
    return app(
      'client',
      'Mon espace',
      u,
      hello +
        kpis(
          kpi('Total donné', dh(somme(accepted.map((d) => d.amount))), 'Dons acceptés', 'heart'),
          kpi('Mes dons', n(dons.length), 'Depuis votre inscription', 'gift'),
          kpi('Acceptés', n(accepted.length), 'Validés par l’équipe', 'circle-check'),
          kpi(
            'En attente',
            n(dons.filter((d) => d.status === 'en_attente').length),
            'Réponse à venir',
            'clock'
          )
        ) +
        formulaireDon(edit) +
        mesDons(dons)
    );
  },

  send(v, u) {
    // Seul un compte accepté par l'équipe peut faire un don.
    if (!u || u.role !== 'client' || u.status !== 'actif') return go('client.html');

    // ----- Annuler un don en attente : le don et ses notifications disparaissent ensemble -----
    if (v.annuler) {
      const id = Number(v.annuler);
      const done = changer(() => {
        if (!donModifiable(u, id)) return false;
        supprimer('notifications', (x) => x.kind === 'don' && x.ref_id === id);
        return supprimer('donations', (d) => d.id === id);
      });
      flash(done ? `Le don DON-${id} est annulé.` : 'Ce don a déjà été traité.', Boolean(done));
      return go('client.html');
    }

    // ----- Créer ou modifier un don -----
    const err = {};
    const amount = entier(v.amount, 10, 1000000);
    const message = v.message.replaceAll('\r\n', '\n');
    if (amount === null) err.amount = 'Indiquez un montant entre 10 et 1,000,000 DH.';
    if (message.length > 500) err.message = 'Le message est limité à 500 caractères.';
    if (Object.keys(err).length) return refuser(v, err);
    const category = cats()[v.category] ? v.category : Object.keys(cats(true))[0];
    const don = { category, amount, method: REMISES[v.method] ? v.method : 'virement', message };
    sessionStorage.removeItem('intent');

    if (get('don')) {
      const id = Number(get('don'));
      const done = changer(() => {
        const row = donModifiable(u, id);
        if (!row) return false;
        Object.assign(row, don);
        for (const x of db().notifications) {
          if (x.kind === 'don' && x.ref_id === id) x.body = texteDon(u, amount, category);
        }
        return true;
      });
      flash(done ? `Le don DON-${id} est à jour.` : 'Ce don a déjà été traité.', done);
      return go('client.html');
    }
    // Le don est « en attente » et les administrateurs sont prévenus.
    changer(() => {
      const id = ajouter('donations', {
        user_id: u.id,
        ...don,
        status: 'en_attente',
        created_at: dateTexte(),
        decided_at: null,
        decided_by: null
      });
      notifyAdmins('don', id, 'Nouveau don à valider', texteDon(u, amount, category));
    });
    flash('Merci ! Votre don est envoyé à l’équipe pour validation.');
    go('client.html');
  }
});
