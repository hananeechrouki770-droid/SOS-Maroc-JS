/* Petites fonctions utilisées partout : textes, nombres, dates et listes fixes. */

const BLEU = '#168BD2';
const MOIS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre'
];
// Façons de remettre un don : code enregistré => texte affiché
const REMISES = {
  virement: 'Virement bancaire',
  especes: 'Espèces au siège',
  remise: 'Remise en main propre'
};
const TYPES_DONATEUR = ['Particulier', 'Entreprise', 'Association'];

/** Sécurise un texte avant de le placer dans le HTML : protection contre les failles XSS. */
function e(v) {
  if (v === null || v === undefined) return '';
  // Le signe & est remplacé en premier, sinon les autres remplacements seraient abîmés.
  return String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Nombre avec séparateur de milliers : 2450 devient 2,450. */
function n(v) {
  return Math.round(v).toLocaleString('en-US');
}

/** Montant en dirhams : 450000 devient 450,000 DH. */
function dh(v) {
  return n(v) + ' DH';
}

/** Somme d'une liste de nombres. */
function somme(list) {
  let total = 0;
  for (const nombre of list) {
    total += nombre;
  }
  return total;
}

/** Met deux chiffres : 7 devient 07. */
function deux(v) {
  return String(v).padStart(2, '0');
}

/** Date et heure au format enregistré : 2026-12-27 15:40:00. Ce format se compare et se trie comme un texte. */
function dateTexte(d = new Date()) {
  // getMonth() commence à 0 : janvier vaut 0.
  const jour = `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
  const heure = `${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}`;
  return jour + ' ' + heure;
}

/** Date du jour : 2026-12-27. */
function aujourdhui() {
  return dateTexte().slice(0, 10);
}

/** Premier jour du mois, décalé de quelques mois : premierJour(2026, 12, 1) donne 2027-01-01. */
function premierJour(annee, mois, plus = 0) {
  const d = new Date(annee, mois - 1 + plus, 1);
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-01`;
}

/** Date courte en français : 2026-12-27 devient 27 déc. 2026. */
function fdate(d) {
  const noms = [
    'janv.',
    'févr.',
    'mars',
    'avr.',
    'mai',
    'juin',
    'juil.',
    'août',
    'sept.',
    'oct.',
    'nov.',
    'déc.'
  ];
  const annee = d.slice(0, 4);
  const mois = Number(d.slice(5, 7));
  const jour = Number(d.slice(8, 10));
  return `${jour} ${noms[mois - 1]} ${annee}`;
}

/** Temps écoulé : « À l’instant », « Il y a 5 min », « Il y a 2 h », ou la date après 24 heures. */
function ago(d) {
  const date = new Date(d.replace(' ', 'T'));
  const secondes = (Date.now() - date) / 1000;
  if (secondes < 60) return 'À l’instant';
  if (secondes < 3600) return `Il y a ${Math.floor(secondes / 60)} min`;
  if (secondes < 86400) return `Il y a ${Math.floor(secondes / 3600)} h`;
  return fdate(d);
}

/** Lit une valeur de l'adresse, par exemple ?page=2. */
function get(name) {
  const params = new URLSearchParams(location.search);
  const valeur = params.get(name) || '';
  return valeur.trim();
}

/** Nombre entier compris entre deux limites, ou null si le texte ne convient pas. */
function entier(text, min, max) {
  // Entre 1 et 12 chiffres, et rien d'autre
  if (!/^\d{1,12}$/.test(text)) return null;
  const v = Number(text);
  if (v < min || v > max) return null;
  return v;
}

/** Vérifications communes aux formulaires. */
function emailValide(v) {
  // Un nom, le signe @, un site, un point, puis au moins deux lettres
  return v.length <= 190 && /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:.]{2,}$/.test(v);
}
function telephoneValide(v) {
  // Entre 8 et 20 signes : chiffres, espaces, +, parenthèses, points ou tirets
  return /^[0-9+ ().-]{8,20}$/.test(v);
}

/** Mot de passe accepté : entre 8 et 72 caractères. */
function motDePasseValide(v) {
  return v.length >= 8 && v.length <= 72;
}

/** Adresse d'une photo : fichier du site, ou photo ajoutée par l'administrateur (gardée en texte « data: »). */
function photo(image) {
  if (image.startsWith('data:')) return image;
  return 'assets/img/' + image;
}

/** Contrôle CRC32 : même texte, même nombre. Utilisé pour la couleur des avatars et les fichiers ZIP. */
function crc32(bytes) {
  let c = ~0;
  for (const b of bytes) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}

/** Texte sans accents ni majuscules, pour les recherches : « Leïla » et « leila » donnent le même résultat. */
function simple(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

