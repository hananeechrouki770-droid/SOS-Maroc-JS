/*
 * Création d'un fichier CSV : un simple texte, avec une ligne par élément et des colonnes séparées par « ; ».
 * Excel en français attend le point-virgule, car la virgule y sert aux nombres décimaux.
 */

/** Prépare une valeur pour le CSV. */
function csvCellule(valeur) {
  // Un nombre ne pose aucun problème.
  if (typeof valeur === 'number') return String(valeur);
  let texte = String(valeur ?? '');
  // Un texte qui commence par = + - @ serait lu comme une formule par Excel : l'apostrophe l'en empêche.
  if (/^[=+\-@\t\r]/.test(texte)) texte = "'" + texte;
  // Point-virgule, guillemet ou retour à la ligne : le texte est mis entre guillemets, et les siens sont doublés.
  if (/[;"\r\n]/.test(texte)) texte = '"' + texte.replaceAll('"', '""') + '"';
  return texte;
}

/** Texte complet du fichier. titres : noms des colonnes. lignes : tableau de tableaux. */
function csvTexte(titres, lignes) {
  return [titres, ...lignes].map((ligne) => ligne.map(csvCellule).join(';')).join('\r\n');
}

/** Fabrique le fichier et le télécharge. */
function csv(nom, titres, lignes) {
  // \uFEFF, au début du fichier, indique à Excel que les accents sont en UTF-8.
  const blob = new Blob(['\uFEFF' + csvTexte(titres, lignes)], { type: 'text/csv;charset=utf-8' });
  telechargerBlob(nom + '.csv', blob);
}

/** Bouton « Exporter en CSV » des pages Donations et Rapports. */
function csvDons(dons, nom = 'donations-' + aujourdhui()) {
  // Map : retrouve vite un donateur par son identifiant.
  const users = new Map(db().users.map((u) => [u.id, u]));
  const types = cats();
  const lignes = dons.map((d) => [
    'DON-' + d.id,
    d.created_at.slice(0, 10),
    users.get(d.user_id).name,
    users.get(d.user_id).email,
    types[d.category].name,
    d.amount,
    STATUTS[d.status][2]
  ]);
  csv(nom, ['Référence', 'Date', 'Donateur', 'Email', 'Type de don', 'Montant (DH)', 'Statut'], lignes);
}

/** Bouton « Exporter en CSV » de la page Donateurs. */
function csvDonateurs(donateurs) {
  const lignes = donateurs.map((u) => [
    u.name,
    u.email,
    u.phone,
    u.city,
    u.type,
    u.created_at.slice(0, 10),
    u.given,
    STATUTS[u.status][2]
  ]);
  csv(
    'donateurs-' + aujourdhui(),
    ['Nom', 'Email', 'Téléphone', 'Ville', 'Type', 'Inscription', 'Total donné (DH)', 'Statut'],
    lignes
  );
}
