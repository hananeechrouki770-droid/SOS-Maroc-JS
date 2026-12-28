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

page({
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
