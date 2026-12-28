/* Messages et notifications en direct */
(function () {
  'use strict';

  const { $, $$ } = window.SOS;

  /* Messages */
  const toast = $('#toast');
  let toastTimer;
  // Cache le message après un délai en millisecondes
  const hideLater = (ms) => {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-open'), ms);
  };
  if (toast.classList.contains('is-open')) hideLater(5500);

  /* Notifications en direct : le navigateur prévient cette page quand un autre onglet modifie les données */
  if ($('[data-poll]')) {
    // Dernière notification d'un utilisateur, ou undefined s'il n'en a pas
    const newest = (id) => {
      const list = db().notifications.filter((x) => x.user_id === id);
      return list[list.length - 1];
    };
    // Identifiant de la dernière notification déjà vue
    const first = newest(user().id);
    let lastId = first ? first.id : 0;
    const refresh = () => {
      // Compte supprimé ou refusé : retour à la connexion
      const u = user();
      if (!u) {
        window.location.href = 'login.html';
        return;
      }
      const count = unread(u.id);
      const last = newest(u.id);
      // Mise à jour du chiffre sur la cloche et dans le menu
      $$('[data-unread]').forEach((el) => {
        el.textContent = count;
        el.hidden = !count;
      });
      // Nouvelle notification : message cliquable. textContent évite d'exécuter du HTML reçu.
      if (last && last.id > lastId) {
        const link = document.createElement('a');
        link.href = 'notifications.html';
        link.textContent = window.t(last.title) + ' : ' + window.t(last.body);
        $('span', toast).replaceChildren(link);
        toast.classList.remove('toast--error');
        toast.classList.add('is-open');
        hideLater(9000);
        lastId = last.id;
      }
    };
    // « storage » se déclenche seulement dans les autres onglets du même navigateur.
    window.addEventListener('storage', (e) => {
      if (e.key === CLE_BASE && e.newValue) refresh();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refresh();
    });
  }
})();
