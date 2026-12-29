/*
 * Moteur des pages. Chaque page appelle page(nom, { … }), avec son nom (data-page dans le HTML) et :
 *   role  : 'admin', 'client' ou 'tous' (connecté) ; rien pour une page publique
 *   show  : fonction qui renvoie le HTML de la page
 *   send  : fonction appelée quand un formulaire est envoyé
 *   files : téléchargements proposés par les boutons data-export
 */

let PAGE = null;
// Chiffres lus ensuite par interface/charts.js
let CHIFFRES = null;

// Champs jamais gardés ni modifiés : les espaces d'un mot de passe comptent.
const MOTS_DE_PASSE = ['password', 'current', 'new'];

/** Va à une autre adresse. La même adresse : la page est rechargée. */
function go(to) {
  const url = new URL(to, location.href);
  if (url.pathname !== location.pathname || url.search !== location.search) {
    location.href = url;
    return;
  }
  if (url.hash) location.hash = url.hash;
  location.reload();
}

/** Garde une valeur pour la page suivante. */
function garder(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value));
}

/** Lit une valeur gardée par la page précédente, puis l'efface : elle ne sert qu'une fois. */
function reprendre(key) {
  const texte = sessionStorage.getItem(key);
  sessionStorage.removeItem(key);
  return texte ? JSON.parse(texte) : null;
}

/** Message affiché une fois sur la page suivante. */
function flash(text, ok = true) {
  garder('message', [text, ok]);
}

/** Formulaire refusé : la page est rechargée avec la saisie et les erreurs. Les mots de passe ne sont pas gardés. */
function refuser(values, errors) {
  const kept = {};
  for (const champ in values) {
    // Un fichier choisi (photo) n'est pas un texte : il ne peut pas être gardé.
    if (typeof values[champ] === 'string' && !MOTS_DE_PASSE.includes(champ)) kept[champ] = values[champ];
  }
  garder('saisie', { adresse: location.pathname + location.search, values: kept, errors: errors });
  go(location.href);
}

/** Saisie refusée au chargement précédent : { values, errors }. */
function saisie() {
  const s = reprendre('saisie');
  if (s && s.adresse === location.pathname + location.search) return s;
  return { values: {}, errors: {} };
}

/** Vérifie les droits, fabrique le HTML, le traduit et l'affiche. */
function page(nom, options) {
  // Un fichier de js/pages contient parfois deux pages : seule celle du HTML (data-page) est affichée.
  if (document.documentElement.dataset.page !== nom) return;
  PAGE = options;
  const html = contenu() || '';
  const arabe = lang() === 'ar';
  document.documentElement.lang = lang();
  // L'arabe se lit de droite à gauche et utilise une autre police.
  document.documentElement.dir = arabe ? 'rtl' : 'ltr';
  if (arabe)
    document.head.insertAdjacentHTML(
      'beforeend',
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">'
    );
  const pageEntiere = html + pied(html !== '');
  document.body.insertAdjacentHTML('afterbegin', traduirePage(pageEntiere));
}

/** HTML de la page, ou rien si le visiteur est envoyé vers une autre page. */
function contenu() {
  if (choisirLangue()) return '';
  const u = user();
  const role = PAGE.role;
  // Page privée et visiteur non connecté : page de connexion
  if (role && !u) return go(role === 'tous' ? 'login.html' : 'login.html?role=' + role);
  // Mauvais rôle : retour à son propre espace
  if (role && role !== 'tous' && u.role !== role) return go(homeOf(u));
  return PAGE.show(u);
}

/** Lit les champs d'un formulaire : { name: 'Salma', city: 'Rabat' }. */
function lireFormulaire(form) {
  const values = {};
  new FormData(form).forEach((valeur, champ) => {
    const estTexte = typeof valeur === 'string' && !MOTS_DE_PASSE.includes(champ);
    values[champ] = estTexte ? valeur.trim() : valeur;
  });
  return values;
}

function seDeconnecter() {
  sessionStorage.removeItem('uid');
  go('index.html');
}

/** Bouton Accepter, Refuser ou Supprimer d'un administrateur. */
function envoyerDecision(values) {
  const u = user();
  if (!u || u.role !== 'admin') return go('login.html?role=admin');
  const [text, ok] = decider(values.kind, values.id, values.decision, u);
  flash(text, ok);
  // La fiche d'un donateur supprimé n'existe plus : retour à la liste.
  const donateurSupprime = ok && values.kind === 'compte' && values.decision === 'supprimer';
  if (donateurSupprime && location.pathname.endsWith('donor.html')) go('donors.html');
  else go(location.href);
}

/* Formulaires : une seule fonction reçoit tous les envois. forms.js a déjà posé la question de confirmation. */
document.addEventListener('submit', async (ev) => {
  const form = ev.target;
  if (ev.defaultPrevented || form.getAttribute('method') !== 'post') return;
  ev.preventDefault();
  try {
    const values = lireFormulaire(form);
    if (form.dataset.form === 'sortie') seDeconnecter();
    else if (form.dataset.form === 'decision') envoyerDecision(values);
    else await PAGE.send(values, user());
  } catch (err) {
    // La base est revenue à son état précédent ; le plus souvent, la place manque.
    console.error(err);
    if (err.name === 'QuotaExceededError')
      flash('Le stockage du navigateur est plein. Rien n’a été enregistré.', false);
    else flash('Une erreur est survenue. Rien n’a été enregistré.', false);
    go(location.href);
  }
});

/* Téléchargements : boutons « Exporter en Excel », « Exporter en CSV » et « Rapport Word » */
document.addEventListener('click', (ev) => {
  const bouton = ev.target.closest('[data-export]');
  if (bouton) PAGE.files[bouton.dataset.export]();
});

// Retour en arrière : la page est relue, pour ne pas montrer un espace privé après la déconnexion.
window.addEventListener('pageshow', (ev) => {
  if (ev.persisted) location.reload();
});
