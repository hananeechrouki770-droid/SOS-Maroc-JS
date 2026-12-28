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
