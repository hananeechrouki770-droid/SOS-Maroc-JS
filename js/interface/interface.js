/* Outils partagés par les autres scripts. */
// SOS regroupe les outils des scripts du dossier interface.
window.SOS = {
  // t('Annuler') : le texte dans la langue choisie, ou le texte français s'il n'est pas traduit
  t: (text) => DICTIONNAIRES[lang()].js[text] || text,
  // $('.x') : premier élément trouvé, ou null
  $: (sel, root = document) => root.querySelector(sel),
  // $$('.x') : tous les éléments trouvés, dans un tableau
  $$: (sel, root = document) => Array.from(root.querySelectorAll(sel))
};

/* Remplace les balises <i data-lucide="…"> par des icônes SVG. */
if (window.lucide) window.lucide.createIcons();

/* ====================================================================== */

/* Menu mobile, menus déroulants et en-tête */
(function () {
  'use strict';

  const { $, $$ } = window.SOS;

  /* Menu mobile */
  // Barre latérale, fond sombre et bouton d'ouverture (absents du site public)
  const sidebar = $('#sidebar');
  const scrim = $('#scrim');
  const opener = $('#menu-open');

  // Ouvre ou ferme le menu, bloque le défilement derrière lui et déplace le focus du clavier.
  function setMenu(open) {
    sidebar.classList.toggle('is-open', open);
    scrim.classList.toggle('is-open', open);
    opener.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('#menu-close').focus({ preventScroll: true });
    else if (sidebar.contains(document.activeElement)) opener.focus();
  }

  if (sidebar && opener) {
    opener.addEventListener('click', () => setMenu(true));
    $('#menu-close').addEventListener('click', () => setMenu(false));
    scrim.addEventListener('click', () => setMenu(false));
    // Passage au grand écran : le menu du téléphone est refermé.
    window.matchMedia('(min-width: 1024px)').addEventListener('change', () => setMenu(false));
  }

  /* Panneaux déroulants (menu du site public) */
  const togglers = $$('[data-popover]');

  // Ferme tous les panneaux, sauf celui donné
  function closePopovers(except) {
    togglers.forEach((btn) => {
      if (btn === except) return;
      btn.setAttribute('aria-expanded', 'false');
      document.getElementById(btn.dataset.popover).classList.remove('is-open');
    });
  }

  togglers.forEach((btn) => {
    // Un clic ouvre le panneau, un second clic le ferme.
    btn.addEventListener('click', () => {
      closePopovers(btn);
      const open = document.getElementById(btn.dataset.popover).classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // Clic en dehors du panneau, ou sur un de ses liens : fermeture
  document.addEventListener('click', (e) => {
    if (
      !e.target.closest('[data-popover]') &&
      (!e.target.closest('.popover') || e.target.closest('.popover a'))
    )
      closePopovers();
  });

  // Touche Échap : ferme le panneau et le menu
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openBtn = togglers.find((b) => b.getAttribute('aria-expanded') === 'true');
    closePopovers();
    if (openBtn) openBtn.focus();
    if (sidebar && sidebar.classList.contains('is-open')) setMenu(false);
  });

  /* En-tête du site public */
  const siteNav = $('#site-nav');
  if (siteNav) {
    // Une ombre apparaît sous l'en-tête quand la page défile.
    const onScroll = () => siteNav.classList.toggle('shadow-lg', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();

/* ====================================================================== */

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
  // Ouvre la fenêtre avec le texte de data-confirm (voir act dans composants/elements.js).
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
  // Un seul écouteur pour tous les formulaires, même ceux ajoutés par la recherche (délégation d'événements).
  // true : il passe avant celui de outils/page.js.
  document.addEventListener(
    'submit',
    (e) => {
      const form = e.target;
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
    },
    true
  );

  /* Erreurs en temps réel : les mêmes règles qu'à l'envoi (verifier, dans chaque page) */
  function montrerErreur(champ, texte) {
    const ancienne = document.getElementById(champ.name + '-err');
    if (ancienne) ancienne.remove();
    champ.classList.toggle('field--error', Boolean(texte));
    champ.setAttribute('aria-invalid', String(Boolean(texte)));
    if (!texte) return;
    // Le message se place sous le champ, ou sous la boîte qui contient aussi le bouton œil.
    let place = champ;
    if (champ.parentElement.classList.contains('relative')) place = champ.parentElement;
    place.insertAdjacentHTML('afterend', messageErreur(champ.name, window.t(texte)));
  }
  function verifierChamp(e) {
    const champ = e.target;
    const form = champ.form;
    if (!form || !champ.name || !PAGE.verifier) return;
    if (form.getAttribute('method') !== 'post' || form.dataset.form) return;
    const erreurs = PAGE.verifier(lireFormulaire(form));
    montrerErreur(champ, erreurs[champ.name]);
  }
  // Pendant la frappe, puis quand on quitte le champ
  document.addEventListener('input', verifierChamp);
  document.addEventListener('focusout', verifierChamp);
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

/* ====================================================================== */

/* Listes : recherche en temps réel, tri, pages et nombre de lignes, sans recharger la page */
(function () {
  'use strict';

  const { $ } = window.SOS;

  // Change l'adresse, puis affiche de nouveau la liste
  function changerListe(params, ancre = '') {
    const zone = $('#liste');
    // Page sans zone de liste (dons d'un donateur) : elle est rechargée.
    if (!zone) {
      location.href = '?' + params + ancre;
      return;
    }
    history.replaceState(null, '', '?' + params);
    zone.innerHTML = traduirePage(PAGE.liste());
    if (window.lucide) window.lucide.createIcons();
  }

  // Recherche et filtres : on attend 300 ms sans frappe avant de chercher (debouncing).
  let attente;
  document.addEventListener('input', (e) => {
    const form = e.target.closest('[data-filtres]');
    if (!form) return;
    clearTimeout(attente);
    attente = setTimeout(() => {
      const params = new URLSearchParams(location.search);
      new FormData(form).forEach((valeur, champ) => params.set(champ, valeur));
      params.delete('page');
      changerListe(params);
    }, 300);
  });

  // 10, 25 ou 50 lignes par page
  document.addEventListener('change', (e) => {
    if (!e.target.matches('[data-taille]')) return;
    const params = new URLSearchParams(location.search);
    params.set('taille', e.target.value);
    params.delete('page');
    changerListe(params, e.target.dataset.taille);
  });

  // Titres des colonnes et numéros de page
  document.addEventListener('click', (e) => {
    const lien = e.target.closest('#liste a[href^="?"]');
    if (!lien) return;
    e.preventDefault();
    changerListe(new URLSearchParams(lien.getAttribute('href')));
  });
})();

/* ====================================================================== */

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

/* ====================================================================== */

/* Page d’accueil : missions, choix du don, message du logo */
(function () {
  'use strict';

  const { $, $$, t } = window.SOS;

  /* Accueil : panneaux des missions */
  const panels = $$('.panel');
  // Ouvre un panneau et ferme les autres (le CSS réagit à aria-expanded).
  const openPanel = (p) => panels.forEach((x) => x.setAttribute('aria-expanded', String(x === p)));
  panels.forEach((p) => {
    // Ouverture au clic, au clavier, ou au survol de la souris sur grand écran
    p.addEventListener('click', () => openPanel(p));
    p.addEventListener('focus', () => {
      if (p.matches(':focus-visible')) openPanel(p);
    });
    p.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && window.innerWidth >= 1280) openPanel(p);
    });
  });

  /* Villages : la frise affiche le village de l'année choisie */
  const tabs = $$('[data-villages] [role="tab"]');
  const showVillage = (i) =>
    tabs.forEach((tab, k) => {
      tab.setAttribute('aria-selected', String(k === i));
      // Un seul bouton de la frise se trouve sur le chemin de la touche Tab.
      tab.tabIndex = k === i ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.hidden = k !== i;
      // Apparition douce, sauf si l'utilisateur préfère moins d'animations
      if (k === i && window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.gsap.fromTo($('img', panel), { scale: 1.12 }, { scale: 1, duration: 1.1, ease: 'power3.out' });
        window.gsap.fromTo(
          $('.village__text', panel).children,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        );
      }
    });
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showVillage(i));
    // Flèches gauche et droite du clavier : village précédent ou suivant
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const to = (i + step + tabs.length) % tabs.length;
      showVillage(to);
      tabs[to].focus();
    });
  });

  /* Accueil : résumé du geste choisi */
  const gift = $('.gift');
  if (gift) {
    // free : montant libre ; amount : champ caché lu à l'envoi du formulaire (pages/accueil.js)
    const free = $('[name="libre"]', gift),
      amount = $('[name="montant"]', gift);
    const update = () => {
      // Le montant libre passe avant le montant proposé.
      const chip = $('[name="puce"]:checked', gift);
      amount.value = free.value || (chip ? chip.value : '');
      const n = Number(amount.value);
      $('[data-gift-type]', gift).textContent = $('[name="type"]:checked', gift).dataset.name;
      $('[data-gift-amount]', gift).textContent = n ? n.toLocaleString('en-US') + ' ' + t('DH') : '';
      $('[data-gift-go]', gift).textContent = n
        ? t('Offrir') + ' ' + n.toLocaleString('en-US') + ' ' + t('DH')
        : t('Continuer');
    };
    // Écrire un montant décoche les montants proposés ; en choisir un vide le champ libre.
    free.addEventListener('input', () => {
      $$('[name="puce"]', gift).forEach((c) => {
        c.checked = false;
      });
      update();
    });
    gift.addEventListener('change', (e) => {
      if (e.target.name === 'puce') free.value = '';
      update();
    });
    update();
  }

  /* Clic sur le logo : le message sur les droits de l'enfant s'ouvre */
  const message = $('#message');
  if (message) {
    // source : logo cliqué ; le fond bleu s'ouvre à partir de lui.
    const openMessage = (source) => {
      const r = source
        ? source.getBoundingClientRect()
        : { left: window.innerWidth / 2, width: 0, top: 0, height: 0 };
      message.style.setProperty('--x', r.left + r.width / 2 + 'px');
      message.style.setProperty('--y', r.top + r.height / 2 + 'px');
      message.showModal();
      document.body.style.overflow = 'hidden';
    };
    $$('a[href="index.html"]').forEach((a) =>
      a.addEventListener('click', (e) => {
        if (!$('img', a) || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        openMessage(a);
      })
    );
    $$('a, [data-message-close]', message).forEach((b) => b.addEventListener('click', () => message.close()));
    // Appelé aussi après la touche Échap
    message.addEventListener('close', () => {
      document.body.style.overflow = '';
    });
    // Le logo d'une autre page mène à l'accueil avec #message : le message s'ouvre à l'arrivée.
    if (location.hash === '#message') {
      history.replaceState(null, '', location.pathname);
      setTimeout(() => openMessage(), 350);
    }
  } else {
    $$('a[href="index.html"]').forEach((a) => {
      if ($('img', a)) a.href = 'index.html#message';
    });
  }
})();

/* ====================================================================== */

/* Anneau de vidéos en 3D : rotation, glisser, lecture */
(function () {
  'use strict';

  const { $, $$ } = window.SOS;
  const ring = $('[data-orbit]');
  if (!ring) return;

  const turn = $('.orbit__turn', ring),
    scene = $('.orbit__scene', ring),
    toggle = $('[data-orbit-toggle]', ring);
  const cards = $$('.orbit__card', ring).map((el) => ({
    el,
    video: $('video', el),
    button: $('.orbit__play', el)
  }));
  // Angle entre deux cartes, en degrés
  const step = 360 / cards.length;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Un tour complet dure 36 secondes.
  const SPEED = 360 / 36;

  let angle = 0; // rotation actuelle de l'anneau
  let tilt = -9; // inclinaison : 0 pendant la lecture, pour voir la vidéo bien droite
  let push = 0; // élan donné par la souris ou le doigt, en degrés par seconde
  let target = null; // angle à atteindre après un clic, ou null
  let turning = !reduced; // rotation automatique
  let playing = -1; // carte lue avec le son, ou -1
  let visible = false; // section présente à l'écran
  let slow = false; // souris au-dessus d'une carte : l'anneau ralentit
  let last = 0;

  /* Position d'une carte par rapport au visiteur : 1 = devant, -1 = derrière */
  const facing = (i) => Math.cos(((angle + i * step) * Math.PI) / 180);
  // Numéro de la carte placée devant
  function front() {
    let best = 0;
    for (let i = 1; i < cards.length; i++) {
      if (facing(i) > facing(best)) best = i;
    }
    return best;
  }

  /* Applique l'angle : les cartes du fond sont plus pâles, celles de devant jouent un aperçu sans le son. */
  function paint() {
    turn.style.setProperty('--angle', angle + 'deg');
    scene.style.setProperty('--tilt', tilt.toFixed(2) + 'deg');
    cards.forEach((c, i) => {
      const f = facing(i);
      c.el.style.setProperty('--shade', ((1 - f) * 0.34).toFixed(3));
      c.el.classList.toggle('is-back', f < 0.1);
      if (i === playing) return;
      const preview = visible && !reduced && playing < 0 && f > 0.45;
      if (preview && c.video.paused) c.video.play().catch(() => {});
      else if (!preview && !c.video.paused) c.video.pause();
    });
  }

  /* Boucle d'animation, active seulement quand la section est visible */
  function frame(now) {
    if (!visible) return;
    // Temps écoulé, limité pour éviter un saut après un changement d'onglet
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (target !== null) {
      // Mouvement vers la carte demandée, de plus en plus lent
      angle += (target - angle) * (reduced ? 1 : Math.min(1, dt * 6));
      if (Math.abs(target - angle) < 0.05) {
        angle = target;
        target = null;
      }
    } else if (!drag && playing < 0) {
      let speed = push;
      if (turning) speed -= slow ? SPEED / 4 : SPEED;
      angle += speed * dt;
      push *= Math.pow(0.08, dt);
      if (Math.abs(push) < 0.5) push = 0;
    }
    tilt += ((playing >= 0 ? 0 : -9) - tilt) * (reduced ? 1 : Math.min(1, dt * 5));
    paint();
    requestAnimationFrame(frame);
  }

  /* Amène une carte devant par le chemin le plus court */
  function bring(i) {
    push = 0;
    // Angle qui reste à parcourir, ramené entre -180 et 180 degrés
    let gap = (-i * step - angle) % 360;
    if (gap >= 180) gap -= 360;
    if (gap < -180) gap += 360;
    target = angle + gap;
  }

  /* L'état est aussi écrit dans le HTML : le CSS change le bouton et la taille des cartes. */
  function state() {
    ring.classList.toggle('is-turning', turning);
    ring.classList.toggle('is-playing', playing >= 0);
    cards.forEach((c, i) => {
      c.el.classList.toggle('is-open', i === playing);
      c.button.hidden = i === playing;
    });
  }

  /* Lecture avec le son : la carte vient devant et prend le format de la vidéo. */
  function play(i) {
    if (playing >= 0) release();
    playing = i;
    turning = false;
    const { el, video } = cards[i];
    el.style.setProperty('--ratio', el.dataset.ratio);
    video.loop = false;
    video.muted = false;
    video.controls = true;
    video.tabIndex = 0;
    video.currentTime = 0;
    video.play().catch(() => {});
    bring(i);
    state();
  }

  /* Remet la vidéo en mode aperçu */
  function release() {
    const { video } = cards[playing];
    video.pause();
    video.controls = false;
    video.muted = true;
    video.loop = true;
    video.tabIndex = -1;
    playing = -1;
  }

  // Glisser terminé à l'instant : le clic qui suit ne lance pas la vidéo.
  let dragged = false;
  cards.forEach((c, i) => {
    c.button.addEventListener('click', () => {
      if (!dragged) {
        play(i);
        c.video.focus({ preventScroll: true });
      }
    });
    // Au clavier, la carte sélectionnée vient devant.
    c.button.addEventListener('focus', () => {
      if (c.button.matches(':focus-visible')) {
        turning = false;
        bring(i);
        state();
      }
    });
    // Fin d'une séquence : la suivante démarre ; après la dernière, l'anneau repart.
    c.video.addEventListener('ended', () => {
      if (playing !== i) return;
      if (i < cards.length - 1) return play(i + 1);
      release();
      turning = !reduced;
      state();
    });
  });

  /* Boutons sous l'anneau */
  toggle.addEventListener('click', () => {
    if (playing >= 0) {
      release();
      turning = true;
    } else turning = !turning;
    target = null;
    state();
  });
  $$('[data-orbit-step]', ring).forEach((b) =>
    b.addEventListener('click', () => {
      // Après la dernière carte, on revient à la première (et inversement).
      const current = playing >= 0 ? playing : front();
      const to = (current + Number(b.dataset.orbitStep) + cards.length) % cards.length;
      if (playing >= 0) play(to);
      else {
        turning = false;
        bring(to);
        state();
      }
    })
  );

  /* Souris ou doigt : on fait tourner l'anneau en le glissant */
  let drag = null;
  scene.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (playing >= 0 || e.button) return;
    drag = { x: e.clientX, from: angle, time: e.timeStamp };
    target = null;
    push = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) {
      dragged = true;
      ring.classList.add('is-dragging');
    }
    const next = drag.from + dx * 0.28;
    // Vitesse du geste : elle continue un peu après le relâchement.
    const dt = Math.max(8, e.timeStamp - drag.time) / 1000;
    push = Math.max(-260, Math.min(260, (next - angle) / dt));
    drag.time = e.timeStamp;
    angle = next;
  });
  const drop = () => {
    drag = null;
    ring.classList.remove('is-dragging');
  };
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);
  scene.addEventListener('pointerover', (e) => {
    slow = e.pointerType === 'mouse' && Boolean(e.target.closest('.orbit__card'));
  });
  scene.addEventListener('pointerleave', () => {
    slow = false;
  });

  /* Hors de l'écran : tout s'arrête pour économiser la batterie. */
  new IntersectionObserver(
    ([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was) {
        last = performance.now();
        requestAnimationFrame(frame);
      }
      if (!visible) cards.forEach((c) => c.video.pause());
    },
    { threshold: 0.05 }
  ).observe(scene);

  state();
  paint();
})();

/* ====================================================================== */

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
