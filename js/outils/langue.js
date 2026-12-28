/* Langues du site : français (langue de départ), arabe et anglais. */

const LANGUES = { ar: 'العربية', fr: 'Français', en: 'English' };
// Rempli par donnees/langue-ar.js et donnees/langue-en.js
const DICTIONNAIRES = { fr: { pages: {}, js: {} } };

/** Langue choisie, gardée dans le navigateur. */
function lang() {
  const code = localStorage.getItem('langue');
  return Object.keys(LANGUES).includes(code) ? code : 'fr';
}

/** Lien du menu des langues (?lang=ar) : enregistre le choix, puis recharge la page sans ce paramètre. */
function choisirLangue() {
  const params = new URLSearchParams(location.search);
  if (!params.has('lang')) return false;
  const code = params.get('lang');
  if (Object.keys(LANGUES).includes(code)) localStorage.setItem('langue', code);
  params.delete('lang');
  let adresse = location.pathname;
  if (params.toString()) adresse += '?' + params;
  location.replace(adresse + location.hash);
  return true;
}

/**
 * Traduit un texte français. Dans le dictionnaire, # remplace n'importe quel nombre et {} n'importe quel texte
 * (un nom, une ville). Un texte absent du dictionnaire reste en français.
 */
function t(text, code = lang()) {
  if (code === 'fr') return text;
  const mots = DICTIONNAIRES[code].pages;

  // 1. Le texte exact est dans le dictionnaire.
  if (Object.hasOwn(mots, text)) return mots[text];

  // 2. Le texte contient des nombres : « 12 dons » est cherché sous la forme « # dons ».
  const nombre = /\d+(?:[.,]\d+)*/g;
  const modele = text.replace(nombre, '#');
  if (modele !== text && Object.hasOwn(mots, modele)) {
    let traduction = mots[modele];
    for (const valeur of text.match(nombre)) {
      traduction = traduction.replace('#', valeur);
    }
    return traduction;
  }

  // 3. Phrase à trous : « Bonjour {} ». Chaque morceau trouvé est traduit, puis remis à sa place.
  for (const phrase of phrasesATrous(code)) {
    const morceaux = phrase.regex.exec(text);
    if (morceaux) {
      let i = 0;
      return phrase.traduction.replace(/\{\}|#/g, () => {
        i++;
        return t(morceaux[i], code);
      });
    }
  }
  return text;
}

/** Phrases à trous du dictionnaire, transformées en expressions régulières (calcul fait une seule fois). */
const phrases = {};
function phrasesATrous(code) {
  if (phrases[code]) return phrases[code];
  phrases[code] = [];
  const mots = DICTIONNAIRES[code].pages;
  for (const francais in mots) {
    if (!francais.includes('{}')) continue;
    const regex = francais
      // Les signes spéciaux (point, parenthèse…) sont protégés par une barre oblique.
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replaceAll('\\{\\}', '(.+?)')
      .replaceAll('#', '(\\d+(?:[.,]\\d+)*)');
    phrases[code].push({ regex: new RegExp('^' + regex + '$', 'su'), traduction: mots[francais] });
  }
  return phrases[code];
}

// Attributs lus par l'utilisateur : ils sont traduits comme les textes.
const ATTRIBUTS_A_TRADUIRE = [
  'aria-label',
  'placeholder',
  'title',
  'alt',
  'data-confirm',
  'data-confirm-ok',
  'data-name',
  'data-label',
  'data-chat-ask'
];

/** Traduit un texte de la page en gardant les espaces du début et de la fin. */
function traduireTexte(text) {
  const milieu = text.trim();
  if (!milieu) return text;
  const francais = milieu.replaceAll('\u00A0', ' ');
  let traduction = t(francais);
  // Arabe : les numéros de téléphone et les pourcentages gardent leur ordre de lecture.
  if (lang() === 'ar')
    traduction = traduction.replace(
      /\+?\d[\d().-]*(?: [\d().-]+){3,}|[+-]\d+(?:[.,]\d+)*%/g,
      '\u2066$&\u2069'
    );
  if (traduction === francais) return text;
  const debut = text.slice(0, text.indexOf(milieu));
  const fin = text.slice(debut.length + milieu.length);
  return debut + traduction + fin;
}

/** Traduit le HTML d'une page : les textes entre les balises et les attributs lus par l'utilisateur. */
function traduirePage(html) {
  if (lang() === 'fr') return html;
  // <template> transforme le texte HTML en éléments, sans les afficher.
  const modele = document.createElement('template');
  modele.innerHTML = html;
  for (const element of modele.content.querySelectorAll('*')) {
    for (const nom of ATTRIBUTS_A_TRADUIRE) {
      const valeur = element.getAttribute(nom);
      if (valeur) element.setAttribute(nom, traduireTexte(valeur));
    }
    // Le contenu d'une zone de texte appartient à l'utilisateur : il n'est pas traduit.
    if (['TEXTAREA', 'SCRIPT', 'STYLE'].includes(element.tagName)) continue;
    for (const enfant of element.childNodes) {
      if (enfant.nodeType === Node.TEXT_NODE) enfant.data = traduireTexte(enfant.data);
    }
  }
  return modele.innerHTML;
}
