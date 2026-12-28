/* Calculs des statistiques. Seuls les dons acceptés comptent dans les montants. */

/** Année et mois d'une ligne : « 2026-12-27 15:40:00 » donne 2026 et 12. */
function annee(row) {
  return Number(row.created_at.slice(0, 4));
}
function mois(row) {
  return Number(row.created_at.slice(5, 7));
}

function estClient(u) {
  return u.role === 'client' && u.status !== 'refuse';
}

/** Montant d'un don : utilisé pour additionner des montants au lieu de compter des lignes. */
function montant(don) {
  return don.amount;
}

/** Dernière année contenant des dons : sert de référence aux statistiques. */
function statsYear() {
  let derniere = 0;
  for (const don of db().donations) {
    if (annee(don) > derniere) derniere = annee(don);
  }
  return derniere || new Date().getFullYear();
}

/** Douze cases, une par mois. Sans value on compte les lignes ; avec value on additionne ce qu'elle renvoie. */
function parMois(rows, value) {
  const cases = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const row of rows) {
    cases[mois(row) - 1] += value ? value(row) : 1;
  }
  return cases;
}

/** Regroupe des lignes : { Casablanca: 12, Rabat: 8 }. value : comme dans parMois. */
function regrouper(rows, key, value) {
  const groupes = {};
  for (const row of rows) {
    const nom = key(row);
    if (!groupes[nom]) groupes[nom] = 0;
    groupes[nom] += value ? value(row) : 1;
  }
  return groupes;
}

/** Transforme { Rabat: 8, Casablanca: 12 } en liste triée : [['Casablanca', 12], ['Rabat', 8]]. */
function plusGrandsDAbord(groupes) {
  return Object.entries(groupes).sort((a, b) => b[1] - a[1]);
}

/** Montant et nombre de dons de chaque type, dans l'ordre des types. */
function parType(dons) {
  const montants = regrouper(dons, (d) => d.category, montant);
  const nombres = regrouper(dons, (d) => d.category);
  const resultat = { categories: [], categoryAmounts: [], categoryCounts: [] };
  for (const type of Object.values(cats())) {
    resultat.categories.push(type.name);
    resultat.categoryAmounts.push(montants[type.code] || 0);
    resultat.categoryCounts.push(nombres[type.code] || 0);
  }
  return resultat;
}

/** Séries d'une année, utilisées par les graphiques. */
function chartData(y) {
  const dons = db().donations;
  const clients = db().users.filter(estClient);
  const acceptes = dons.filter((d) => d.status === 'accepte');
  const acceptesAnnee = acceptes.filter((d) => annee(d) === y);
  const acceptesAvant = acceptes.filter((d) => annee(d) === y - 1);

  // Total des inscrits, mois après mois : on part du total des années précédentes.
  const newDonors = parMois(clients.filter((u) => annee(u) === y));
  let total = clients.filter((u) => annee(u) < y).length;
  const donors = [];
  for (const nouveaux of newDonors) {
    total += nouveaux;
    donors.push(total);
  }

  // Les 6 dernières années et les 7 plus grandes villes
  const annees = Object.entries(regrouper(acceptes, annee, montant)).slice(-6);
  const clientsAvecVille = clients.filter((u) => u.city);
  const villes = plusGrandsDAbord(regrouper(clientsAvecVille, (u) => u.city)).slice(0, 7);
  const types = parType(acceptesAnnee);

  return {
    year: y,
    amount: parMois(acceptesAnnee, montant),
    amountPrev: parMois(acceptesAvant, montant),
    count: parMois(dons.filter((d) => annee(d) === y)),
    years: annees.map((ligne) => ligne[0]),
    annual: annees.map((ligne) => ligne[1]),
    donors: donors,
    newDonors: newDonors,
    categories: types.categories,
    categoryAmounts: types.categoryAmounts,
    categoryCounts: types.categoryCounts,
    cities: villes.map((ligne) => ligne[0]),
    cityDonors: villes.map((ligne) => ligne[1])
  };
}

/** Dons faits entre deux dates (la seconde n'est pas comprise). */
function donsEntre(from, to) {
  return db().donations.filter((d) => d.created_at >= from && d.created_at < to);
}

/** Les 5 donateurs les plus généreux d'une liste de dons. v : montant donné, c : nombre de dons. */
function meilleurs(acceptes) {
  const montants = regrouper(acceptes, (d) => d.user_id, montant);
  const nombres = regrouper(acceptes, (d) => d.user_id);
  const premiers = plusGrandsDAbord(montants).slice(0, 5);
  return premiers.map(([id, v]) => ({ ...trouver('users', id), v: v, c: nombres[id] }));
}

/** Chiffres d'un mois : montants, dons reçus, nouveaux donateurs, détail par jour et par type. */
function monthData(y, m) {
  const from = premierJour(y, m);
  const to = premierJour(y, m, 1);
  const dons = donsEntre(from, to);
  const acceptes = dons.filter((d) => d.status === 'accepte');

  // Une case par jour. Le jour 0 du mois suivant est le dernier jour de ce mois.
  const nombreDeJours = new Date(y, m, 0).getDate();
  const daily = [];
  const dayLabels = [];
  for (let jour = 1; jour <= nombreDeJours; jour++) {
    daily.push(0);
    dayLabels.push(String(jour));
  }
  for (const don of acceptes) {
    const jour = Number(don.created_at.slice(8, 10));
    daily[jour - 1] += don.amount;
  }

  const amount = somme(daily);
  const types = parType(acceptes);
  return {
    received: dons.length,
    accepted: acceptes.length,
    pending: dons.filter((d) => d.status === 'en_attente').length,
    amount: amount,
    average: acceptes.length ? Math.round(amount / acceptes.length) : 0,
    newDonors: db().users.filter((u) => estClient(u) && u.created_at >= from && u.created_at < to).length,
    daily: daily,
    dayLabels: dayLabels,
    categories: types.categories,
    categoryAmounts: types.categoryAmounts,
    categoryCounts: types.categoryCounts,
    top: meilleurs(acceptes)
  };
}
