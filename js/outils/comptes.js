/*
 * Connexion et mots de passe.
 * Attention : sans serveur, cette protection sert à la démonstration. Une personne qui ouvre les outils du
 * navigateur peut lire et modifier localStorage. Un vrai site doit vérifier les droits sur un serveur.
 */

/** Utilisateur connecté, ou null. La session dure jusqu'à la fermeture de l'onglet (sessionStorage). */
function user() {
  const id = sessionStorage.getItem('uid');
  if (!id) return null;
  const u = trouver('users', id);
  if (u && u.status !== 'refuse') return u;
  // Compte supprimé ou refusé : la session est fermée.
  sessionStorage.removeItem('uid');
  return null;
}

/** Page d'accueil selon le rôle. */
function homeOf(u) {
  return u.role === 'admin' ? 'dashboard.html' : 'client.html';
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
  return (await hacher(password, sel)) === saved;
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
