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
  let liste = '';
  for (const etape of steps) {
    liste += `<li class="flex gap-4 p-5 rounded-2xl bg-mist">${house(etape[0])}
        <div><b class="block">${etape[1]}</b><span class="text-sm text-muted">${etape[2]}</span></div>
      </li>`;
  }
  return `<section data-aos="fade-up" class="card p-6 sm:p-10">
    <h2 class="text-2xl font-extrabold">Votre compte est en cours de validation</h2>
    <p class="mt-2 max-w-xl text-muted leading-relaxed">Un administrateur a reçu votre demande. Dès qu’il l’accepte, vous recevez une notification ici et vous pouvez faire votre premier don.</p>
    <ol class="mt-8 grid md:grid-cols-3 gap-4">${liste}
    </ol>
  </section>`;
}

/** Une carte à choisir par type de don. choisi : code du type coché. */
function cartesTypes(types, choisi) {
  let cartes = '';
  for (const type of Object.values(types)) {
    let checked = '';
    if (type.code === choisi) checked = ' checked';
    cartes += `<label class="choice"><input type="radio" name="category" value="${type.code}" class="sr-only"${checked}><img src="${photo(type.image)}" alt="" loading="lazy"><span>${e(type.name)}</span>${ic('circle-check', 'choice__tick')}</label>`;
  }
  return cartes;
}

/** Formulaire d'un nouveau don, ou d'un don à modifier (edit). */
function formulaireDon(edit) {
  const types = cats(true);
  // Le type du don à modifier reste proposé, même s'il est masqué depuis.
  if (edit && !types[edit.category]) types[edit.category] = cats()[edit.category];
  // Le choix fait sur l'accueil remplit le formulaire à l'avance.
  const intent = JSON.parse(sessionStorage.getItem('intent') || '{}');
  const s = saisie();
  const err = s.errors;
  // Valeurs de départ, puis celles du don à modifier, puis la dernière saisie refusée
  let v = { category: intent.category, amount: intent.amount, method: 'virement', message: '' };
  v = fusionner(v, edit);
  v = fusionner(v, s.values);
  if (!types[v.category]) v.category = Object.keys(types)[0];

  let titreForm = 'Faire un don';
  let bouton = 'Envoyer mon don';
  let retour = '';
  if (edit) {
    titreForm = 'Modifier le don DON-' + edit.id;
    bouton = 'Enregistrer';
    retour = '<a class="btn btn--line !min-h-[52px]" href="client.html">Retour</a>';
  }
  return `<section id="don" data-aos="fade-up" class="card p-5 sm:p-8">
    <h2 class="text-2xl font-extrabold">${titreForm}</h2><p class="mt-1 text-muted">Que souhaitez-vous offrir ?</p>
    <form method="post" class="mt-6">
      <fieldset><legend class="sr-only">Type de don</legend><div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        ${cartesTypes(types, v.category)}
      </div></fieldset>
      <div class="mt-6 grid md:grid-cols-2 gap-5">
        ${input('Montant ou valeur estimée (DH)', 'amount', v.amount, 'number', 'required min="10" max="1000000" step="1" inputmode="numeric" placeholder="500"', err.amount)}
        ${choice('Remise du don', 'method', Object.entries(REMISES), v.method)}
        <div class="md:col-span-2">${textarea('Message (facultatif)', 'message', v.message, 'maxlength="500" placeholder="Décrivez votre don : quantité, âge des enfants, état…"', err.message)}</div>
      </div>
      <div class="mt-6 flex flex-wrap items-center gap-5"><button class="btn btn--primary !min-h-[52px] !px-7">${ic('heart')}${bouton}</button>${retour}
        <p class="text-sm text-muted max-w-md">Rien n’est prélevé en ligne. L’équipe valide votre don, puis vous contacte pour la remise.</p>
      </div>
    </form>
  </section>`;
}

/** Boutons Modifier et Annuler : seulement pour un don en attente. */
function boutonsDon(d) {
  if (d.status !== 'en_attente') return '';
  return `<span class="inline-flex gap-2"><a class="icon-btn icon-btn--sm" href="client.html?don=${d.id}#don" aria-label="Modifier DON-${d.id}" title="Modifier">${ic('pencil')}</a>
  <form method="post" data-confirm="Annuler le don DON-${d.id} ?" data-confirm-ok="Annuler le don"><input type="hidden" name="annuler" value="${d.id}"><button class="icon-btn icon-btn--sm icon-btn--danger" aria-label="Annuler DON-${d.id}" title="Annuler">${ic('trash-2')}</button></form></span>`;
}

/** Historique des dons, 10 par page. */
function mesDons(dons) {
  const p = paginer(dons);
  let lignes = '';
  for (const d of p.rows) {
    lignes += `<tr>
      <td class="lead">${catPill(d.category)}</td>
      <td data-label="Référence" class="font-semibold">DON-${d.id}</td>
      <td data-label="Montant" class="num font-extrabold">${dh(d.amount)}</td>
      <td data-label="Date" class="text-muted">${fdate(d.created_at)}</td>
      <td data-label="Statut">${badge(d.status)}</td>
      <td data-label="Actions" class="num">${boutonsDon(d)}</td>
    </tr>`;
  }
  let contenuPanneau = emptyState('gift', 'Votre premier don apparaîtra ici.');
  let pagination = '';
  if (dons.length > 0) {
    contenuPanneau = `<table class="table table--stack">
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
    ${lignes}</tbody></table>`;
    pagination = pager(p, 'donations', '#mes-dons');
  }
  const panneau = panel('Mes dons', 'L’historique de vos gestes', '', contenuPanneau, pagination);
  return `<div id="mes-dons" class="scroll-mt-24">${panneau}</div>`;
}

page('client', {
  role: 'client',

  show(u) {
    const active = u.status === 'actif';
    const bonjour = 'Bonjour ' + e(u.name.split(' ')[0]);

    // client.html?don=12 : le donateur veut modifier ce don.
    let edit = null;
    if (get('don')) {
      if (active) edit = donModifiable(u, get('don'));
      if (!edit) {
        flash('Ce don n’est plus modifiable.', false);
        return go('client.html');
      }
    }

    // Compte pas encore accepté : pas de formulaire
    if (!active) {
      const attente = 'Votre compte attend la validation de l’équipe.';
      const entetePage = banner(bonjour, attente, 'enfants.jpg', '', 'center 35%');
      return app('client', 'Mon espace', u, entetePage + enValidation());
    }

    const dons = db().donations.filter((d) => d.user_id === u.id);
    dons.sort((a, b) => b.id - a.id);
    const acceptes = dons.filter((d) => d.status === 'accepte');
    const enAttente = dons.filter((d) => d.status === 'en_attente');
    const total = somme(acceptes.map(montant));

    const bouton = btnLink('Faire un don', '#don', 'btn--sun', 'arrow-down');
    const entetePage = banner(bonjour, 'Merci d’être aux côtés des enfants.', 'enfants.jpg', bouton, 'center 35%');
    const chiffres = kpis([
      kpi('Total donné', dh(total), 'Dons acceptés', 'heart'),
      kpi('Mes dons', n(dons.length), 'Depuis votre inscription', 'gift'),
      kpi('Acceptés', n(acceptes.length), 'Validés par l’équipe', 'circle-check'),
      kpi('En attente', n(enAttente.length), 'Réponse à venir', 'clock')
    ]);
    return app('client', 'Mon espace', u, entetePage + chiffres + formulaireDon(edit) + mesDons(dons));
  },

  verifier(v) {
    const err = {};
    if (entier(v.amount, 10, 1000000) === null) err.amount = 'Indiquez un montant entre 10 et 1,000,000 DH.';
    if (v.message.replaceAll('\r\n', '\n').length > 500) err.message = 'Le message est limité à 500 caractères.';
    return err;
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
      if (done) flash(`Le don DON-${id} est annulé.`);
      else flash('Ce don a déjà été traité.', false);
      return go('client.html');
    }

    // ----- Créer ou modifier un don -----
    const err = PAGE.verifier(v);
    if (aDesErreurs(err)) return refuser(v, err);
    const amount = Number(v.amount);
    const message = v.message.replaceAll('\r\n', '\n');

    // Valeur inconnue dans le formulaire : on prend un choix par défaut.
    let category = v.category;
    if (!cats()[category]) category = Object.keys(cats(true))[0];
    let method = v.method;
    if (!REMISES[method]) method = 'virement';
    sessionStorage.removeItem('intent');

    // Modifier un don qui existe
    if (get('don')) {
      const id = Number(get('don'));
      const done = changer(() => {
        const row = donModifiable(u, id);
        if (!row) return false;
        row.category = category;
        row.amount = amount;
        row.method = method;
        row.message = message;
        // Le texte de la notification est mis à jour aussi.
        for (const x of db().notifications) {
          if (x.kind === 'don' && x.ref_id === id) x.body = texteDon(u, amount, category);
        }
        return true;
      });
      if (done) flash(`Le don DON-${id} est à jour.`);
      else flash('Ce don a déjà été traité.', false);
      return go('client.html');
    }

    // Nouveau don : il est « en attente » et les administrateurs sont prévenus.
    changer(() => {
      const id = ajouter('donations', {
        user_id: u.id,
        category: category,
        amount: amount,
        method: method,
        message: message,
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
