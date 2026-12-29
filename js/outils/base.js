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
    for (let k = 0; k < 8; k++) {
      if (c & 1) c = (c >>> 1) ^ 0xedb88320;
      else c = c >>> 1;
    }
  }
  return ~c >>> 0;
}

/** Réunit deux objets dans un nouvel objet. Si un champ existe dans les deux, celui du second est gardé. */
function fusionner(premier, second) {
  const resultat = {};
  for (const champ in premier) resultat[champ] = premier[champ];
  for (const champ in second) resultat[champ] = second[champ];
  return resultat;
}

/** Vérifie si un objet contient des erreurs : {} donne false, { email: '…' } donne true. */
function aDesErreurs(erreurs) {
  return Object.keys(erreurs).length > 0;
}

/** Texte sans accents ni majuscules, pour les recherches : « Leïla » et « leila » donnent le même résultat. */
function simple(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/* ====================================================================== */

/*
 * Les données du site, gardées dans le navigateur avec localStorage. Il n'y a ni serveur ni base MySQL.
 * localStorage ne garde que du texte : JSON.stringify écrit les données, JSON.parse les relit.
 */

const CLE_BASE = 'sos_villages';

// Champs de chaque liste. Une ligne est enregistrée sans le nom des champs, pour prendre moins de place.
const CHAMPS = {
  users: ['id', 'role', 'name', 'email', 'password', 'phone', 'city', 'type', 'status', 'created_at'],
  donations: [
    'id',
    'user_id',
    'category',
    'amount',
    'method',
    'message',
    'status',
    'created_at',
    'decided_at',
    'decided_by'
  ],
  categories: ['code', 'name', 'icon', 'description', 'image', 'active'],
  notifications: ['id', 'user_id', 'kind', 'ref_id', 'title', 'body', 'read_at', 'created_at'],
  villages: ['id', 'name', 'place', 'year', 'houses', 'status', 'description']
};

// Copie des données en mémoire. null : il faut les relire dans localStorage.
let base = null;

/** Objet vers liste de valeurs : { id: 1, name: 'Salma' } devient [1, 'Salma']. */
function objetVersLigne(objet, champs) {
  const ligne = [];
  for (const champ of champs) {
    if (objet[champ] === undefined) ligne.push(null);
    else ligne.push(objet[champ]);
  }
  return ligne;
}

/** Le contraire : [1, 'Salma'] devient { id: 1, name: 'Salma' }. */
function ligneVersObjet(ligne, champs) {
  const objet = {};
  for (let i = 0; i < champs.length; i++) {
    objet[champs[i]] = ligne[i];
  }
  return objet;
}

/** Renvoie les données. Première visite : elles sont créées par donnees/depart.js. */
function db() {
  if (base) return base;
  const texte = localStorage.getItem(CLE_BASE);
  if (!texte) {
    base = donneesDeDepart();
    enregistrer();
    return base;
  }
  const lu = JSON.parse(texte);
  base = { ids: lu.ids };
  for (const liste in CHAMPS) {
    base[liste] = [];
    // Une liste absente (ancienne version du site) est lue comme une liste vide.
    for (const ligne of lu[liste] || []) {
      base[liste].push(ligneVersObjet(ligne, CHAMPS[liste]));
    }
  }
  // Données créées avant l'ajout des villages : on les complète, sans rien effacer.
  if (!base.ids.villages) {
    ajouterNouveautes(base);
    enregistrer();
  }
  return base;
}

/** Écrit les données dans le navigateur. */
function enregistrer() {
  const aEcrire = { ids: base.ids };
  for (const liste in CHAMPS) {
    aEcrire[liste] = [];
    for (const objet of base[liste]) {
      aEcrire[liste].push(objetVersLigne(objet, CHAMPS[liste]));
    }
  }
  localStorage.setItem(CLE_BASE, JSON.stringify(aEcrire));
}

/**
 * Modifie les données. Elles sont d'abord relues, car un autre onglet a pu les changer. En cas d'erreur, rien
 * n'est enregistré : c'est tout ou rien.
 */
function changer(action) {
  base = null;
  try {
    const resultat = action();
    // L'action n'a pas lu les données : on les charge avant de les écrire.
    db();
    enregistrer();
    return resultat;
  } catch (erreur) {
    base = null;
    throw erreur;
  }
}

/** Ajoute une ligne avec un nouvel identifiant, et le renvoie. */
function ajouter(list, row) {
  const data = db();
  data.ids[list] = data.ids[list] + 1;
  row.id = data.ids[list];
  data[list].push(row);
  return row.id;
}

/** Supprime les lignes qui correspondent, et renvoie leur nombre. */
function supprimer(list, test) {
  const data = db();
  const avant = data[list].length;
  data[list] = data[list].filter((row) => !test(row));
  return avant - data[list].length;
}

/** Trouve une ligne par son identifiant, ou null. */
function trouver(list, id) {
  return db()[list].find((row) => row.id === Number(id)) || null;
}

/** Types de dons : code => type. activeOnly : seulement ceux que les donateurs voient. */
function cats(activeOnly = false) {
  const types = {};
  for (const type of db().categories) {
    if (type.active || !activeOnly) types[type.code] = type;
  }
  return types;
}

/** Retour aux données de départ (bouton de la page Paramètres). */
function reinitialiser() {
  localStorage.removeItem(CLE_BASE);
  base = null;
  db();
}

// Un autre onglet a modifié les données : la copie en mémoire n'est plus à jour.
window.addEventListener('storage', (ev) => {
  if (ev.key === CLE_BASE) base = null;
});
