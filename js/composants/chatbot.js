/* Fenêtre du chatbot. Les réponses viennent de outils/chatbot.js, les clics sont gérés par interface/chatbot.js. */
function chatbotWindow() {
  const first = [
    'Où sont les six villages ?',
    'Comment faire un don ?',
    'Peut-on visiter un village ?',
    'Que sais-tu faire ?'
  ];
  return `<button type="button" class="chat-open" data-chat-open aria-expanded="false" aria-controls="chat">${ic('message-circle')}<span>Une question ?</span></button>
  <section id="chat" class="chat" role="dialog" aria-label="Assistant SOS VILLAGES" hidden>
    <header class="chat__head"><span class="chat__face">${ic('house')}</span>
      <div><b>Assistant SOS VILLAGES</b><small>Automatique, site non officiel</small></div><button type="button" data-chat-close aria-label="Fermer la discussion">${ic('x')}</button>
    </header>
    <div class="chat__log" role="log" aria-live="polite" tabindex="0">
      <p class="chat__msg">Bonjour ! Posez-moi une question sur SOS Villages d’Enfants Maroc. T9der tsowelni b darija, أو بالعربية.</p>
    </div>
    <div class="chat__next" aria-label="Questions suggérées">${first.map((text) => `<button type="button" data-chat-ask="${text}">${text}</button>`).join('')}</div>
    <form class="chat__form"><label class="sr-only" for="chat-q">Votre question</label><input id="chat-q" type="text" maxlength="300" autocomplete="off" placeholder="Écrivez votre question" dir="auto"><button aria-label="Envoyer">${ic('send')}</button></form>
  </section>`;
}
