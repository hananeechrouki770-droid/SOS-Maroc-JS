/*
 * Chatbot : trouve, dans donnees/accueil.js, la réponse qui correspond le mieux à une question.
 * Tout se passe dans le navigateur : aucune question n'est enregistrée ni envoyée à un autre site.
 */

// Mots trop fréquents pour désigner un sujet à eux seuls : ils comptent moins que les autres.
const MOTS_COURANTS =
  'association sos village villages enfant enfants don dons drari wlad ljam3iya جمعية اطفال قرية قرى طفل jeunes maison mere familles شباب chabab dar aider flous lflous site موقع donner تبرع اتبرع';

const ARABE = /\p{Script=Arabic}/u;

/** Remplace plusieurs morceaux de texte en un seul passage (les plus longs d'abord). */
function remplacer(text, pairs) {
  const morceaux = Object.keys(pairs).sort((a, b) => b.length - a.length);
  const regex = new RegExp(morceaux.join('|'), 'gu');
  return text.replace(regex, (morceau) => pairs[morceau]);
}

/**
 * Découpe un texte en mots simplifiés, pour comparer malgré les accents, les majuscules et les différentes
 * façons d'écrire la darija : « ch7al », « chhal » et « xhal » donnent le même mot.
 */
function chatWords(text) {
  text = remplacer(text.toLowerCase(), {
    à: 'a',
    â: 'a',
    ä: 'a',
    é: 'e',
    è: 'e',
    ê: 'e',
    ë: 'e',
    î: 'i',
    ï: 'i',
    ô: 'o',
    ö: 'o',
    ù: 'u',
    û: 'u',
    ü: 'u',
    ç: 'c',
    œ: 'oe',
    أ: 'ا',
    إ: 'ا',
    آ: 'ا',
    ى: 'ي',
    ة: 'ه',
    ـ: ''
  });
  // Voyelles courtes de l'arabe retirées, puis séparation sur tout ce qui n'est ni lettre ni chiffre
  const words = text
    .replace(/[\u064B-\u0652]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
  return words.map((w) => {
    // Arabe : l'article « ال » et les petits mots collés devant sont retirés.
    if (ARABE.test(w)) return w.length > 4 ? w.replace(/^(?:وال|بال|فال|كال|لل|ال)/u, '') : w;
    if (/^\d+$/.test(w)) return w;
    w = remplacer(w, {
      ch: 'x',
      sh: 'x',
      kh: 'h',
      gh: 'g',
      ph: 'f',
      ou: 'o',
      7: 'h',
      5: 'h',
      9: 'k',
      q: 'k',
      c: 'k',
      3: 'a',
      2: 'a',
      w: 'o',
      u: 'o',
      y: 'i'
    });
    // Lettres doublées réduites à une seule : « tabarro3 » et « tabaro3 » sont identiques.
    return w.replace(/(.)\1+/gu, '$1');
  });
}

/** Distance de Levenshtein : nombre de lettres à changer pour passer d'un mot à l'autre. */
function distance(a, b) {
  // Première ligne du tableau : 0, 1, 2, 3…
  let avant = [];
  for (let j = 0; j <= b.length; j++) avant.push(j);
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= b.length; j++) {
      const difference = a[i - 1] === b[j - 1] ? 0 : 1;
      const retirer = avant[j] + 1;
      const ajouterLettre = ligne[j - 1] + 1;
      const changerLettre = avant[j - 1] + difference;
      ligne.push(Math.min(retirer, ajouterLettre, changerLettre));
    }
    avant = ligne;
  }
  return avant[b.length];
}

/** Deux mots se ressemblent : identiques, même début (pluriel, conjugaison) ou une faute de frappe. */
function chatSame(asked, known) {
  if (asked === known) return true;
  // Arabe : une lettre collée devant le mot (ب، و، ل، ف) ne change pas son sens.
  const glued = /^[بولف](.{3,})$/u.exec(asked);
  if (glued && glued[1] === known) return true;
  // Mots courts ou de longueurs trop différentes : ils doivent être identiques.
  if (known.length < 5 || asked.length < 5) return false;
  if (Math.abs(asked.length - known.length) > 3) return false;
  if (asked.startsWith(known)) return true;
  // Darija : les voyelles changent selon les personnes, on compare aussi les consonnes (ntbra3, ntberre3).
  const bones = known.replace(/[aeio]/g, '');
  if (bones.length >= 4 && bones === asked.replace(/[aeio]/g, '')) return true;
  // Faute de frappe : une lettre d'écart, ou deux dans un mot long
  if (known.length < 6 || ARABE.test(known) || asked[0] !== known[0]) return false;
  const maximum = known.length >= 10 ? 2 : 1;
  return distance(asked, known) <= maximum;
}

/** Langue de la question : 0 = français, 1 = darija en lettres latines, 2 = arabe, 3 = anglais. */
function chatLanguage(text) {
  if (ARABE.test(text)) return 2;
  // Un chiffre au milieu des lettres (3andi, ch7al) ou un mot courant de darija
  const darija =
    /[a-z][23579][a-z]|\b[2379][a-z]{2,}|[a-z]{2,}[379]\b|\b(?:wach|wax|wash|chno|chnou|xno|xnou|xnowa|chnowa|ach|fin|fayn|kifach|kifax|kayf|bghit|baghit|dyal|dial|kayn|kayna|kaynin|kaynine|chhal|xhal|imta|imata|salam|slm|labas|chokran|bslama|had|hadi|lflous|flous|drari|ana|nta|nti|howa|hiya|homa|kay[a-z]{2,}|kat[a-z]{3,}|chkoun|xkon|goli|goliya|nsit|w|khedma|lyoum|mnin|chi|f|zyara|nzor|nzour|nmchi|ndir|ntsejel)\b/i;
  // Mots qui n'existent qu'en anglais
  const english =
    /\b(?:the|what|how|where|who|whom|when|which|why|is|are|does|do|did|can|could|you|your|my|i|to|of|for|and|there|hello|hi|thanks|thank|please|help|want|donate|children|child|kids|volunteer|sponsor|about|goodbye)\b/gi;
  if ((text.match(english) || []).length >= (darija.test(text) ? 2 : 1)) return 3;
  return darija.test(text) ? 1 : 0;
}

const motsCourants = chatWords(MOTS_COURANTS);

/** Points d'une expression : plusieurs mots sont plus précis qu'un mot seul. « ! » marque une expression importante. */
function chatPoints(expression, words) {
  let points = 1;
  if (words.length > 1) points = Math.min(3, words.length * 1.3);
  else if (motsCourants.includes(words[0])) points = 0.6;
  if (expression.startsWith('!')) points += 2;
  return points;
}

// Mots de chaque expression, calculés une seule fois : expression => mots
const expressions = {};

/** Note d'un sujet pour une question. 0 : le sujet n'a aucun rapport. */
function chatNote(topic, asked) {
  const found = {};
  for (const expression of topic.mots.split('|')) {
    if (!expressions[expression]) expressions[expression] = chatWords(expression);
    const words = expressions[expression];
    // Tous les mots de l'expression doivent être présents dans la question.
    const present = words.every((w) => asked.some((a) => chatSame(a, w)));
    if (!present) continue;
    const id = words.join(' ');
    found[id] = Math.max(found[id] || 0, chatPoints(expression, words));
  }
  // Question cliquée dans les suggestions : elle désigne directement son sujet.
  if (topic.question.some((q) => chatWords(q).join(' ') === asked.join(' '))) found.exact = 20;

  const notes = Object.values(found);
  if (!notes.length) return 0;
  // La meilleure expression compte entièrement, les autres seulement un peu.
  const best = Math.max(...notes);
  const autres = somme(notes) - best;
  return best + Math.min(1.5, autres * 0.3);
}

/** Note de chaque sujet, de la plus haute à la plus basse : [[sujet, note], …]. */
function chatScores(asked) {
  const scores = [];
  for (const name in SUJETS) {
    const note = chatNote(SUJETS[name], asked);
    if (note > 0) scores.push([name, note]);
  }
  return scores.sort((a, b) => b[1] - a[1]);
}

/** Remplace {donateurs}, {dons}… par les chiffres du site. */
function chatFill(text, code) {
  if (!text.includes('{')) return text;
  const y = statsYear();
  const donateurs = db().users.filter((u) => u.role === 'client' && u.status === 'actif');
  const dons = db().donations.filter((d) => annee(d) === y);
  const acceptes = dons.filter((d) => d.status === 'accepte');
  const types = Object.values(cats(true)).map((c) => t(c.name, code));
  const virgule = code === 'ar' ? '، ' : ', ';
  return text
    .replaceAll('{donateurs}', n(donateurs.length))
    .replaceAll('{dons}', n(dons.length))
    .replaceAll('{montant}', dh(somme(acceptes.map(montant))))
    .replaceAll('{annee}', y)
    .replaceAll('{types}', () => types.join(virgule).toLowerCase());
}

/** Réponse complète : texte, bouton et questions suggérées. */
function chatAnswer(question) {
  const code = chatLanguage(question);
  // Langue du site qui correspond, pour le texte du bouton
  const site = ['fr', 'fr', 'ar', 'en'][code];
  const label = (k) => SUJETS[k].question[code];
  let scores = chatScores(chatWords(question));
  // « Bonjour, comment faire un don ? » : la politesse passe après la vraie question.
  const real = scores.filter(([k]) => k !== 'bonjour' && k !== 'merci');
  if (real.length) scores = real;
  if (!scores.length) {
    // Sujet inconnu : le chatbot le dit et donne un contact, il n'invente rien.
    return {
      topic: null,
      text: [
        'Je n’ai pas de réponse sûre à cette question. Reformulez-la en quelques mots, ou demandez à l’association : 05 22 80 10 81, info@sos-maroc.org.',
        'Ma 3endich jawab m2akked 3la had so2al. 3awed ktebo b klmat 9lal, wla sowel ljam3iya : 05 22 80 10 81, info@sos-maroc.org.',
        'ليس لدي جواب مؤكد عن هذا السؤال. أعيدوا صياغته بكلمات قليلة أو اسألوا الجمعية: 05 22 80 10 81، info@sos-maroc.org.',
        'I have no reliable answer to this question. Rephrase it in a few words, or ask the association: 05 22 80 10 81, info@sos-maroc.org.'
      ][code],
      link: null,
      next: ['association', 'villages', 'don', 'contact'].map(label)
    };
  }
  const name = scores[0][0];
  const topic = SUJETS[name];
  return {
    topic: name,
    text: chatFill(topic.reponse[code], site),
    link: topic.lien ? [t(topic.lien[0], site), topic.lien[1]] : null,
    next: topic.suite.map(label)
  };
}

/* ====================================================================== */

/* Fenêtre du chatbot. Les réponses viennent du code ci-dessus, les clics sont gérés par interface/interface.js. */
function chatbotWindow() {
  const first = [
    'Où sont les six villages ?',
    'Comment faire un don ?',
    'Peut-on visiter un village ?',
    'Que sais-tu faire ?'
  ];
  let questions = '';
  for (const texte of first) {
    questions += `<button type="button" data-chat-ask="${texte}">${texte}</button>`;
  }
  return `<button type="button" class="chat-open" data-chat-open aria-expanded="false" aria-controls="chat">${ic('message-circle')}<span>Une question ?</span></button>
  <section id="chat" class="chat" role="dialog" aria-label="Assistant SOS VILLAGES" hidden>
    <header class="chat__head"><span class="chat__face">${ic('house')}</span>
      <div><b>Assistant SOS VILLAGES</b><small>Automatique, site non officiel</small></div><button type="button" data-chat-close aria-label="Fermer la discussion">${ic('x')}</button>
    </header>
    <div class="chat__log" role="log" aria-live="polite" tabindex="0">
      <p class="chat__msg">Bonjour ! Posez-moi une question sur SOS Villages d’Enfants Maroc. T9der tsowelni b darija, أو بالعربية.</p>
    </div>
    <div class="chat__next" aria-label="Questions suggérées">${questions}</div>
    <form class="chat__form"><label class="sr-only" for="chat-q">Votre question</label><input id="chat-q" type="text" maxlength="300" autocomplete="off" placeholder="Écrivez votre question" dir="auto"><button aria-label="Envoyer">${ic('send')}</button></form>
  </section>`;
}
