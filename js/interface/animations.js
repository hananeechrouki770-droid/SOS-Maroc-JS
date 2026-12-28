/* SOS VILLAGES – animations (GSAP + AOS). Tout le contenu reste visible sans elles. */
(function () {
  'use strict';

  const root = document.documentElement;
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  // L'utilisateur a demandé moins d'animations dans son système.
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap;
  const intro = document.getElementById('intro');
  // Affiche la page, cachée au départ par la classe « booting » (base.css)
  const show = () => root.classList.remove('booting');

  /* AOS masque les éléments en CSS : on retire l'attribut s'il ne peut pas s'exécuter. */
  const stripAos = () => $$('[data-aos]').forEach((el) => el.removeAttribute('data-aos'));
  // AOS : apparition des blocs marqués data-aos pendant le défilement
  const startAos = () => {
    if (window.AOS && !reduced)
      window.AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, offset: 40 });
    else stripAos();
  };

  // Sans GSAP, ou avec mouvement réduit : la page s'affiche directement.
  if (!gsap || reduced) {
    if (intro) intro.remove();
    startAos();
    show();
    return;
  }

  /* Compteurs : le HTML contient déjà la valeur finale. -------------------- */
  // Fait monter un nombre de 0 à sa valeur. aria-label garde la vraie valeur pour les lecteurs d'écran.
  function runCounter(el) {
    const label = el.textContent;
    const digits = label.match(/[\d,]+/);
    if (!digits) return;
    const target = Number(digits[0].replace(/,/g, ''));
    const state = { v: 0 };
    el.setAttribute('aria-label', label);
    gsap.to(state, {
      v: target,
      duration: 1.6,
      ease: 'power3.out',
      onUpdate() {
        el.textContent = label.replace(digits[0], Math.round(state.v).toLocaleString('en-US'));
      },
      onComplete() {
        el.textContent = label;
      }
    });
  }

  // Lance chaque compteur quand il devient visible à l'écran
  function watchCounters() {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          runCounter(e.target);
        });
      },
      { threshold: 0.4 }
    );
    $$('[data-count]').forEach((el) => io.observe(el));
  }

  /* Mouvements liés au défilement ------------------------------------------- */
  function scrollMotion() {
    const ST = window.ScrollTrigger;
    if (!ST) return;
    gsap.registerPlugin(ST);
    // Barre de progression en haut de la page
    if (document.querySelector('.progress'))
      gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    // Photo qui bouge un peu moins vite que la page
    $$('[data-parallax]').forEach((el) =>
      gsap.fromTo(
        el,
        { yPercent: 0 },
        {
          yPercent: Number(el.dataset.parallax),
          ease: 'none',
          scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
        }
      )
    );
    // Barres de répartition qui se remplissent
    $$('[data-fill]').forEach((el) =>
      gsap.from(el, {
        scaleX: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 95%' }
      })
    );
    // Panneaux des missions, puis numéros des étapes
    if (document.querySelector('.panels') && window.innerWidth >= 1280)
      gsap.from('.panel', {
        y: 90,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.panels', start: 'top 82%' }
      });
    // Barres de la case « Collectés »
    if (document.querySelector('.tile__bars'))
      gsap.from('.tile__bars span', {
        scaleY: 0,
        transformOrigin: 'bottom',
        duration: 0.8,
        stagger: 0.05,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.tile__bars', start: 'top 92%' }
      });
    const steps = $$('.steps li > span');
    if (steps.length)
      gsap.from(steps, {
        scale: 0,
        duration: 0.6,
        stagger: 0.22,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: '.steps', start: 'top 78%' }
      });
    window.addEventListener('load', () => ST.refresh());
  }

  /* Entrée de page --------------------------------------------------------- */
  function enter() {
    show();
    const has = (sel) => document.querySelector(sel);
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // Espaces privés : barre latérale, puis ses liens
    if (has('#sidebar') && window.matchMedia('(min-width: 1024px)').matches) {
      tl.from('#sidebar', { x: -70, opacity: 0, duration: 0.7, clearProps: 'transform,opacity' }, 0);
      tl.from(
        '#sidebar .nav-link',
        { x: -18, opacity: 0, duration: 0.45, stagger: 0.04, clearProps: 'all' },
        0.15
      );
    }
    // Barre du haut, éléments data-enter, puis cartes de chiffres
    if (has('.topbar')) tl.from('.topbar', { y: -24, opacity: 0, duration: 0.6, clearProps: 'all' }, 0.1);
    if (has('[data-enter]'))
      tl.from(
        '[data-enter]',
        { y: 28, opacity: 0, duration: 0.75, stagger: 0.09, clearProps: 'transform,opacity' },
        0.15
      );
    if (has('[data-stat]'))
      tl.from(
        '[data-stat]',
        { y: 34, opacity: 0, scale: 0.97, duration: 0.7, stagger: 0.1, clearProps: 'transform,opacity' },
        0.3
      );

    // Accueil : mots du titre un par un, puis les maisons du village
    if (has('.hero')) {
      tl.from('.hero .word', { yPercent: 115, duration: 0.9, stagger: 0.055, ease: 'power4.out' }, 0.2);
      // Les maisons sortent du sol, en partant de celle du centre.
      tl.from(
        '.home',
        {
          yPercent: 105,
          duration: 1.1,
          stagger: { each: 0.12, from: 'center' },
          ease: 'power4.out',
          clearProps: 'transform'
        },
        0.35
      );
      tl.from('.skyline', { yPercent: 100, duration: 1.2, ease: 'power3.out', clearProps: 'transform' }, 0.7);
    }
    startAos();
    watchCounters();
    scrollMotion();
  }

  /* Intro avec logo -------------------------------------------------------- */
  // L'intro est jouée une seule fois par visite.
  const seen = sessionStorage.getItem('intro');
  sessionStorage.setItem('intro', '1');

  if (intro && !seen) {
    intro.style.animation = 'none';
    show();
    gsap
      .timeline()
      .from('.intro__logo', { y: 18, opacity: 0, duration: 0.7, ease: 'power3.out' }, 0.15)
      .to('.intro__box', { y: -20, opacity: 0, duration: 0.35, ease: 'power2.in' }, 1.4)
      .add(enter, 1.65)
      .to(intro, { yPercent: -100, duration: 0.75, ease: 'power4.inOut' }, 1.6)
      .add(() => intro.remove());
  } else {
    if (intro) intro.remove();
    requestAnimationFrame(() => requestAnimationFrame(enter));
  }

  /* Souris uniquement : inclinaison des cartes ------ */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-tilt]').forEach((card) => {
      gsap.set(card, { transformPerspective: 900 });
      // quickTo : fonctions rapides qui animent la rotation et la hauteur de la carte
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });
      const y = gsap.quickTo(card, 'y', { duration: 0.5, ease: 'power3' });
      // La carte s'incline selon la position de la souris, puis se remet à plat.
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 5);
        rx(((e.clientY - r.top) / r.height - 0.5) * -5);
        y(-4);
      });
      card.addEventListener('pointerleave', () => {
        rx(0);
        ry(0);
        y(0);
      });
    });
  }
})();
