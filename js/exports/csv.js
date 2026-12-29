/*
 * Export CSV : un fichier texte, avec une ligne par élément.
 * Les colonnes sont séparées par « ; », car Excel en français utilise la virgule pour les nombres.
 */

/** Prépare une valeur avant de la mettre dans le fichier. */
function csvCellule(valeur) {
  if (valeur === null || valeur === undefined) return '';
  if (typeof valeur === 'number') return String(valeur);

  let texte = String(valeur);

  // Sécurité : Excel lit un texte qui commence par = + - @ comme une formule. L'apostrophe l'empêche.
  const signesDangereux = ['=', '+', '-', '@', '\t', '\r'];
  if (signesDangereux.includes(texte[0])) {
    texte = "'" + texte;
  }

  // Un texte qui contient ; ou " ou un retour à la ligne doit être entre guillemets.
  if (texte.includes(';') || texte.includes('"') || texte.includes('\n') || texte.includes('\r')) {
    texte = '"' + texte.replaceAll('"', '""') + '"';
  }
  return texte;
}

/** Fabrique tout le texte du fichier : les titres, puis une ligne par élément. */
function csvTexte(titres, lignes) {
  let texte = titres.join(';');
  for (const ligne of lignes) {
    const cellules = ligne.map(csvCellule);
    texte += '\r\n' + cellules.join(';');
  }
  return texte;
}

/** Crée le fichier et le télécharge. */
function csv(nom, titres, lignes) {
  // \uFEFF indique à Excel que le fichier est en UTF-8 : les accents s'affichent bien.
  const contenuDuFichier = '\uFEFF' + csvTexte(titres, lignes);
  const blob = new Blob([contenuDuFichier], { type: 'text/csv;charset=utf-8' });
  telechargerBlob(nom + '.csv', blob);
}

/** Bouton « Exporter en CSV » des pages Donations et Rapports. */
function csvDons(dons, nom) {
  const titres = ['Référence', 'Date', 'Donateur', 'Email', 'Type de don', 'Montant (DH)', 'Statut'];
  const types = cats();
  // Donateurs rangés par identifiant : donateurs[12] donne directement le donateur 12.
  const donateurs = {};
  for (const u of db().users) {
    donateurs[u.id] = u;
  }
  const lignes = [];
  for (const don of dons) {
    const donateur = donateurs[don.user_id];
    lignes.push([
      'DON-' + don.id,
      don.created_at.slice(0, 10),
      donateur.name,
      donateur.email,
      types[don.category].name,
      don.amount,
      STATUTS[don.status][2]
    ]);
  }
  csv(nom, titres, lignes);
}

/** Bouton « Exporter en CSV » de la page Donateurs. */
function csvDonateurs(donateurs) {
  const titres = ['Nom', 'Email', 'Téléphone', 'Ville', 'Type', 'Inscription', 'Total donné (DH)', 'Statut'];
  const lignes = [];
  for (const u of donateurs) {
    lignes.push([
      u.name,
      u.email,
      u.phone,
      u.city,
      u.type,
      u.created_at.slice(0, 10),
      u.given,
      STATUTS[u.status][2]
    ]);
  }
  csv('donateurs-' + aujourdhui(), titres, lignes);
}
