/* Notifications, et réponses de l'administrateur : accepter, refuser, supprimer. */

/** Crée une notification. kind vaut « compte » ou « don », refId est l'identifiant concerné. */
function notify(userId, kind, refId, title, body) {
  ajouter('notifications', {
    user_id: userId,
    kind: kind,
    ref_id: refId,
    title: title,
    body: body,
    read_at: null,
    created_at: dateTexte()
  });
}

/** Liste des administrateurs. */
function lesAdmins() {
  return db().users.filter((u) => u.role === 'admin');
}

/** Envoie la même notification à tous les administrateurs. */
function notifyAdmins(kind, refId, title, body) {
  for (const admin of lesAdmins()) {
    notify(admin.id, kind, refId, title, body);
  }
}

/** Nombre de notifications non lues : c'est le chiffre affiché sur la cloche. */
function unread(userId) {
  return db().notifications.filter((x) => x.user_id === userId && !x.read_at).length;
}

/** Après une décision : prévient le donateur et marque la demande comme lue. ok : accepté ou refusé. */
function announce(kind, id, ok) {
  if (kind === 'compte') {
    if (ok) notify(id, 'compte', id, 'Votre compte est accepté', 'Bienvenue ! Vous pouvez faire votre premier don.');
    else notify(id, 'compte', id, 'Votre compte est refusé', 'L’équipe n’a pas pu valider votre demande.');
  } else {
    const don = trouver('donations', id);
    const debut = `DON-${id}, ${dh(don.amount)}`;
    if (ok) notify(don.user_id, 'don', id, 'Votre don est accepté', debut + '. Merci pour votre générosité !');
    else notify(don.user_id, 'don', id, 'Votre don est refusé', debut + '. Contactez l’équipe pour en savoir plus.');
  }

  // La demande est traitée : elle devient « lue » pour tous les administrateurs.
  const admins = lesAdmins().map((u) => u.id);
  for (const x of db().notifications) {
    if (x.kind === kind && x.ref_id === id && !x.read_at && admins.includes(x.user_id)) {
      x.read_at = dateTexte();
    }
  }
}

/* Les fonctions suivantes renvoient [message, réussite]. */

const ABSENT = ['Cet élément n’existe plus.', false];

/** Supprime un donateur, avec ses dons et ses notifications. */
function supprimerDonateur(id) {
  if (!supprimer('users', (u) => u.id === id && u.role === 'client')) return ABSENT;
  const sesDons = db()
    .donations.filter((d) => d.user_id === id)
    .map((d) => d.id);
  supprimer('donations', (d) => d.user_id === id);
  supprimer('notifications', (x) => {
    if (x.user_id === id) return true;
    if (x.kind === 'compte') return x.ref_id === id;
    return sesDons.includes(x.ref_id);
  });
  return ['Donateur supprimé, avec ses dons.', true];
}

function supprimerDon(id) {
  if (!supprimer('donations', (d) => d.id === id)) return ABSENT;
  supprimer('notifications', (x) => x.kind === 'don' && x.ref_id === id);
  return [`Le don DON-${id} est supprimé.`, true];
}

function supprimerAdmin(id, admin) {
  if (id === admin.id) return ['Vous ne pouvez pas supprimer votre propre compte.', false];
  if (!supprimer('users', (u) => u.id === id && u.role === 'admin')) return ABSENT;
  supprimer('notifications', (x) => x.user_id === id);
  return ['Administrateur supprimé.', true];
}

/** Type de don : impossible à supprimer s'il est utilisé. */
function supprimerType(code) {
  const utilises = db().donations.filter((d) => d.category === code).length;
  if (utilises) return [`Ce type contient ${n(utilises)} dons. Masquez-le au lieu de le supprimer.`, false];
  if (!supprimer('categories', (c) => c.code === code)) return ABSENT;
  return ['Type de don supprimé.', true];
}

/** Accepte ou refuse un compte ou un don en attente. */
function repondre(kind, id, ok, admin) {
  const row = trouver(kind === 'compte' ? 'users' : 'donations', id);
  if (!row || row.status !== 'en_attente') return ['Cette demande a déjà été traitée.', false];

  if (kind === 'compte') {
    row.status = ok ? 'actif' : 'refuse';
    announce(kind, id, ok);
    return [ok ? 'Compte accepté. Le donateur est prévenu.' : 'Compte refusé.', true];
  }
  row.status = ok ? 'accepte' : 'refuse';
  row.decided_at = dateTexte();
  row.decided_by = admin.id;
  announce(kind, id, ok);
  return [ok ? 'Don accepté. Le donateur est prévenu.' : 'Don refusé. Le donateur est prévenu.', true];
}

/** Traite un bouton de l'administrateur. Le code d'un type de don est un texte, les autres id sont des nombres. */
function decider(kind, id, decision, admin) {
  return changer(() => {
    if (decision !== 'supprimer') return repondre(kind, Number(id), decision === 'accepter', admin);
    if (kind === 'compte') return supprimerDonateur(Number(id));
    if (kind === 'don') return supprimerDon(Number(id));
    if (kind === 'admin') return supprimerAdmin(Number(id), admin);
    return supprimerType(id);
  });
}
