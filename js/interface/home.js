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
    // free : montant libre ; amount : champ caché lu à l'envoi du formulaire (pages/index.js)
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
