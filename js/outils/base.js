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
  notifications: ['id', 'user_id', 'kind', 'ref_id', 'title', 'body', 'read_at', 'created_at']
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
    base[liste] = lu[liste].map((ligne) => ligneVersObjet(ligne, CHAMPS[liste]));
  }
  return base;
}

/** Écrit les données dans le navigateur. */
function enregistrer() {
  const aEcrire = { ids: base.ids };
  for (const liste in CHAMPS) {
    aEcrire[liste] = base[liste].map((objet) => objetVersLigne(objet, CHAMPS[liste]));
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
