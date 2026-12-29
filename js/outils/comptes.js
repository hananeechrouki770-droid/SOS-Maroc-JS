
//  * Connexion et mots de passe.

function user() {
  // La session est gardée dans localStorage, comme le demande l'énoncé.
  const id = localStorage.getItem('uid');
  if (!id) return null;
  const u = trouver('users', id);
  if (u && u.status !== 'refuse') return u;
  // Compte supprimé ou refusé : la session est fermée.
  localStorage.removeItem('uid');
  return null;
}

/** Page d'accueil selon le rôle. */
function homeOf(u) {
  if (u.role === 'admin') return 'dashboard.html';
  return 'client.html';
}

/** Octets écrits en hexadécimal : [10, 255] devient 0aff. */
function hex(bytes) {
  let texte = '';
  for (const octet of bytes) {
    texte += octet.toString(16).padStart(2, '0');
  }
  return texte;
}

/** Texte au hasard, différent à chaque appel. */
function hexAuHasard(nombreOctets) {
  return hex(crypto.getRandomValues(new Uint8Array(nombreOctets)));
}

/**
 * Mot de passe haché avec PBKDF2 : 100 000 tours et un sel différent pour chaque compte. Résultat
 * « sel:empreinte ». Sans sel donné, un nouveau est créé.
 */
async function hacher(password, sel) {
  if (sel === undefined) sel = hexAuHasard(8);
  const encodeur = new TextEncoder();
  const cle = await crypto.subtle.importKey('raw', encodeur.encode(password), 'PBKDF2', false, ['deriveBits']);
  const reglages = { name: 'PBKDF2', hash: 'SHA-256', salt: encodeur.encode(sel), iterations: 100000 };
  const empreinte = await crypto.subtle.deriveBits(reglages, cle, 256);
  return sel + ':' + hex(new Uint8Array(empreinte));
}

/** Vérifie un mot de passe : il est haché avec le même sel, puis comparé. */
async function motDePasseJuste(password, saved) {
  if (!saved) return false;
  const sel = saved.split(':')[0];
  const nouveau = await hacher(password, sel);
  return nouveau === saved;
}

/** Un compte existe-t-il déjà avec cet email ? sauf : compte à ignorer (celui qu'on modifie). */
function emailPris(email, sauf = 0) {
  return db().users.some((u) => u.email === email && u.id !== Number(sauf));
}

/* Essais de connexion : cinq échecs bloquent l'email pendant 15 minutes. Un essai s'écrit [email, heure]. */

/** Essais ratés des 15 dernières minutes. */
function lireEssais() {
  const essais = JSON.parse(localStorage.getItem('essais') || '[]');
  return essais.filter((essai) => Date.now() - essai[1] < 15 * 60 * 1000);
}

function emailBloque(email) {
  return lireEssais().filter((essai) => essai[0] === email).length >= 5;
}

function ajouterEssai(email) {
  const essais = lireEssais();
  essais.push([email, Date.now()]);
  localStorage.setItem('essais', JSON.stringify(essais));
}

function effacerEssais(email) {
  const essais = lireEssais().filter((essai) => essai[0] !== email);
  localStorage.setItem('essais', JSON.stringify(essais));
}

/* ====================================================================== */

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
  // Identifiants de ses dons
  const sesDons = [];
  for (const don of db().donations) {
    if (don.user_id === id) sesDons.push(don.id);
  }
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

function supprimerVillage(id) {
  if (!supprimer('villages', (x) => x.id === id)) return ABSENT;
  return ['Village supprimé.', true];
}

/** Accepte ou refuse un compte ou un don en attente. */
function repondre(kind, id, ok, admin) {
  let row = null;
  if (kind === 'compte') row = trouver('users', id);
  else row = trouver('donations', id);
  if (!row || row.status !== 'en_attente') return ['Cette demande a déjà été traitée.', false];

  // ----- Un compte -----
  if (kind === 'compte') {
    if (ok) row.status = 'actif';
    else row.status = 'refuse';
    announce(kind, id, ok);
    if (ok) return ['Compte accepté. Le donateur est prévenu.', true];
    return ['Compte refusé.', true];
  }

  // ----- Un don -----
  if (ok) row.status = 'accepte';
  else row.status = 'refuse';
  row.decided_at = dateTexte();
  row.decided_by = admin.id;
  announce(kind, id, ok);
  if (ok) return ['Don accepté. Le donateur est prévenu.', true];
  return ['Don refusé. Le donateur est prévenu.', true];
}

/** Traite un bouton de l'administrateur. Le code d'un type de don est un texte, les autres id sont des nombres. */
function decider(kind, id, decision, admin) {
  return changer(() => {
    if (decision !== 'supprimer') return repondre(kind, Number(id), decision === 'accepter', admin);
    if (kind === 'compte') return supprimerDonateur(Number(id));
    if (kind === 'don') return supprimerDon(Number(id));
    if (kind === 'admin') return supprimerAdmin(Number(id), admin);
    if (kind === 'village') return supprimerVillage(Number(id));
    return supprimerType(id);
  });
}
