/* Chatbot : ouverture, envoi des questions et affichage des réponses */
(function () {
  'use strict';

  const { $, $$ } = window.SOS;
  const chat = $('#chat');
  // Le chatbot n'existe que sur la page d'accueil.
  if (!chat) return;

  const log = $('.chat__log', chat),
    next = $('.chat__next', chat),
    form = $('.chat__form', chat),
    field = $('#chat-q');
  const opener = $('.chat-open');
  // Élément qui a ouvert la fenêtre : il reprend le focus à la fermeture.
  let from = opener;
  let busy = false;

  /* Ouverture et fermeture */
  function open(source) {
    if (chat.hidden) from = source || opener;
    chat.hidden = false;
    opener.setAttribute('aria-expanded', 'true');
    // Sur téléphone, on n'ouvre pas le clavier tout de suite.
    if (window.matchMedia('(pointer: fine)').matches) field.focus({ preventScroll: true });
    else $('[data-chat-close]', chat).focus({ preventScroll: true });
  }
  function close() {
    chat.hidden = true;
    opener.setAttribute('aria-expanded', 'false');
    from.focus({ preventScroll: true });
  }

  /* Ajoute un message. textContent : le texte n'est jamais lu comme du HTML. */
  function say(text, mine) {
    const p = document.createElement('p');
    p.className = 'chat__msg' + (mine ? ' chat__msg--me' : '');
    p.dir = 'auto';
    // Numéros de téléphone isolés : dans un texte arabe, leurs chiffres restent dans le bon ordre.
    p.textContent = text.replace(/\d{2}(?: \d{2}){4}/g, '\u2066$&\u2069');
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  /* Remplace les questions suggérées */
  function suggest(list) {
    next.replaceChildren(
      ...list.map((text) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dir = 'auto';
        b.dataset.chatAsk = text;
        b.textContent = text;
        return b;
      })
    );
  }

  /* Affiche la question, puis la réponse trouvée par chatAnswer (outils/chatbot.js) */
  async function ask(question) {
    question = question.trim();
    if (!question || busy) return;
    busy = true;
    say(question, true);
    suggest([]);
    const wait = document.createElement('p');
    wait.className = 'chat__msg chat__wait';
    wait.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
    log.append(wait);
    log.scrollTop = log.scrollHeight;
    // La réponse est immédiate : une courte pause laisse le temps de voir sa question.
    await new Promise((done) => setTimeout(done, 450));
    const answer = chatAnswer(question);
    wait.remove();
    const p = say(answer.text);
    if (answer.link) {
      const a = document.createElement('a');
      [a.textContent, a.href] = answer.link;
      // Un lien vers un autre site s'ouvre dans un nouvel onglet.
      if (a.host !== location.host) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      p.append(a);
    }
    suggest(answer.next);
    // On montre le début d'une longue réponse, pas sa fin.
    log.scrollTop = p.offsetTop - log.offsetTop - 60;
    busy = false;
  }

  /* Boutons de la page : ouvrir la fenêtre, ou l'ouvrir avec une question toute prête */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chat-open], [data-chat-ask], [data-chat-close]');
    if (!b) {
      // Un lien interne (#dons, #villages) ferme la fenêtre sur téléphone, pour voir la section.
      const a = e.target.closest('.chat__msg a');
      if (a && a.host === location.host && window.innerWidth < 640) close();
      return;
    }
    if ('chatClose' in b.dataset) return close();
    open(b);
    if (b.dataset.chatAsk) ask(b.dataset.chatAsk);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return;
    ask(field.value);
    field.value = '';
  });

  /* Champ de la section « Posez votre question » */
  $$('[data-chat-form]').forEach((f) =>
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('input', f);
      open($('button', f));
      ask(input.value);
      input.value = '';
    })
  );

  // Touche Échap : fermeture
  chat.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
})();
