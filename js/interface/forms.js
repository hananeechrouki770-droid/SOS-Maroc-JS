/* Formulaires : mot de passe, confirmation, recherche, envoi */
(function () {
  'use strict';

  const { $, $$, t } = window.SOS;

  /* Mot de passe visible ou masqué */
  $$('[data-eye]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      // Le champ passe du type « password » au type « text », et inversement.
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', t(show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'));
    })
  );

  /* Fenêtre de confirmation */
  const dialog = $('#confirm');
  // Formulaire qui attend la réponse de l'utilisateur
  let pending = null;
  // Ouvre la fenêtre avec le texte de data-confirm (voir act dans composants/formulaires.js).
  function ask(form) {
    // Ancien navigateur sans <dialog> : confirmation simple
    if (!dialog.showModal) {
      if (window.confirm(form.dataset.confirm)) {
        form.confirmed = true;
        form.requestSubmit();
      }
      return;
    }
    pending = form;
    $('#confirm-text').textContent = form.dataset.confirm;
    $('[data-yes]', dialog).textContent = form.dataset.confirmOk || t('Confirmer');
    dialog.showModal();
    // Le bouton « Annuler » est sélectionné pour éviter une suppression par erreur.
    $('[data-no]', dialog).focus();
  }
  // Annuler ou cliquer à côté : la fenêtre se ferme, rien n'est envoyé.
  $('[data-no]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  // Confirmer : le formulaire est marqué comme confirmé, puis envoyé.
  $('[data-yes]', dialog).addEventListener('click', () => {
    const f = pending;
    dialog.close();
    f.confirmed = true;
    f.requestSubmit();
  });

  // Liste qui envoie son formulaire dès qu'on change la valeur (année des rapports)
  $$('[data-autosubmit]').forEach((el) => el.addEventListener('change', () => el.form.submit()));

  /* Recherche d'un donateur dans la fiche d'un don */
  const finder = $('[data-donor-search]');
  if (finder) {
    // Remplit la liste des propositions : 10 donateurs actifs au maximum
    const showDonors = () => {
      const search = simple(finder.value.trim());
      const list = $('#donor-list');
      list.textContent = '';
      if (search.length < 2) return;
      const active = db().users.filter((u) => u.role === 'client' && u.status === 'actif');
      const found = active.filter((u) => simple(u.name + ' ' + u.email).includes(search));
      for (const u of found.slice(0, 10)) {
        const option = document.createElement('option');
        option.value = u.email;
        option.label = u.name;
        list.append(option);
      }
    };
    let wait;
    finder.addEventListener('input', () => {
      clearTimeout(wait);
      // On attend 220 ms sans frappe avant de chercher.
      wait = setTimeout(showDonors, 220);
    });
  }

  /* Formulaires : confirmation et protection contre le double envoi */
  $$('form').forEach((form) =>
    form.addEventListener('submit', (e) => {
      // Action à confirmer : l'envoi est arrêté et la question posée.
      if (form.dataset.confirm && !form.confirmed) {
        e.preventDefault();
        ask(form);
        return;
      }
      // Les boutons sont désactivés après l'envoi : un double clic ne crée pas deux dons.
      if (form.getAttribute('method') === 'post')
        setTimeout(() =>
          form.querySelectorAll('button:not([type="button"])').forEach((b) => {
            b.disabled = true;
          })
        );
    })
  );
  // Retour en arrière du navigateur : les boutons redeviennent actifs.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted)
      $$('button:disabled').forEach((b) => {
        b.disabled = false;
      });
  });

  /* Boutons « Imprimer » */
  $$('[data-print]').forEach((btn) => btn.addEventListener('click', () => window.print()));
})();
