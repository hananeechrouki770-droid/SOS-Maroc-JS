/* SOS VILLAGES – graphiques Chart.js */
(function () {
  'use strict';

  const { t } = window.SOS;

  // Aucun graphique sur la page : le script s'arrête.
  const canvases = Array.from(document.querySelectorAll('canvas[data-chart]'));
  if (!canvases.length) return;

  // Chart.js non chargé : un message remplace chaque graphique.
  if (!window.Chart) {
    canvases.forEach((c) => {
      const p = document.createElement('p');
      p.className = 'absolute inset-0 grid place-items-center text-sm text-center';
      p.textContent = t('Graphique indisponible : connexion Internet requise pour charger Chart.js.');
      c.replaceWith(p);
    });
    return;
  }

  /* Chiffres calculés par chartData et monthData (outils/statistiques.js) ----------- */
  const MONTHS = [
    'Janv.',
    'Févr.',
    'Mars',
    'Avr.',
    'Mai',
    'Juin',
    'Juil.',
    'Août',
    'Sept.',
    'Oct.',
    'Nov.',
    'Déc.'
  ].map(t);
  const DATA = CHIFFRES;
  // Position de la plus grande valeur, mise en valeur en bleu vif
  const best = (list) => list.indexOf(Math.max(...list));

  /* Palette du site : bleu frais et blanc pur */
  const CLAIR = {
    brand: '#168BD2',
    soft: '#A8D8F5',
    sky: '#69B9EC',
    navy: '#123F5F',
    ink: '#3F6480',
    grid: '#D9EEFC',
    fond: '#FFFFFF'
  };
  // Mode sombre : seules ces couleurs changent.
  const SOMBRE = { soft: '#2F6085', navy: '#E8F3FB', ink: '#A6C3D7', grid: '#21435D', fond: '#10263A' };
  const C = {};
  const choisirCouleurs = () => Object.assign(C, CLAIR, theme() === 'dark' ? SOMBRE : {});
  choisirCouleurs();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Formats : 2,450 / 2,450 DH / 450K ou 1.2M sur les axes
  const fmt = (n) => n.toLocaleString('en-US');
  const dh = (n) => fmt(n) + ' ' + t('DH');
  const compact = (n) => {
    if (n >= 1000000) return Math.round(n / 10000) / 100 + 'M';
    if (n >= 1000) return Math.round(n / 100) / 10 + 'K';
    return String(n);
  };

  // Réglages communs à tous les graphiques : police, animation, info-bulle
  const D = window.Chart.defaults;
  D.font.family =
    (document.dir === 'rtl' ? '"IBM Plex Sans Arabic", ' : '') + 'Manrope, system-ui, sans-serif';
  D.font.size = 12.5;
  D.font.weight = 600;
  D.color = C.ink;
  D.maintainAspectRatio = false;
  if (reduced) D.animation = false;
  else
    Object.assign(D.animation, {
      duration: 1100,
      easing: 'easeOutQuart',
      delay: (c) =>
        c.type === 'data' && c.mode === 'default' && c.chart.config.type === 'bar' ? c.dataIndex * 45 : 0
    });
  /* Les barres montent sans glisser de côté. */
  D.animations.numbers.properties = ['y', 'borderWidth', 'radius', 'tension'];
  D.interaction = { mode: 'index', intersect: false };
  D.plugins.legend.display = false;
  Object.assign(D.plugins.tooltip, {
    backgroundColor: '#123F5F',
    padding: 12,
    cornerRadius: 12,
    titleFont: { size: 13, weight: 700 },
    bodyFont: { size: 13, weight: 600 },
    boxPadding: 6,
    usePointStyle: true,
    caretSize: 6
  });

  /* Étiquettes directes, limitées aux index choisis --------------------------- */
  const labelPlugin = {
    id: 'directLabels',
    descriptors: { _scriptable: false, _indexable: false },
    afterDatasetsDraw(chart, args, opts) {
      if (!opts || !opts.format) return;
      const di = opts.dataset || 0;
      const horizontal = chart.options.indexAxis === 'y';
      const ctx = chart.ctx;
      ctx.save();
      ctx.font = '700 12.5px Manrope, system-ui, sans-serif';
      ctx.fillStyle = C.navy;
      chart.getDatasetMeta(di).data.forEach((el, i) => {
        if (opts.only && !opts.only.includes(i)) return;
        const text = opts.format(chart.data.datasets[di].data[i]);
        ctx.textAlign = horizontal ? 'left' : opts.align || 'center';
        ctx.textBaseline = horizontal ? 'middle' : 'bottom';
        ctx.fillText(text, el.x + (horizontal ? 8 : 0), el.y - (horizontal ? 0 : 9));
      });
      ctx.restore();
    }
  };

  window.Chart.register(labelPlugin);

  // Axes communs : vertical avec un format de nombre, horizontal sans grille
  const yAxis = (format, extra) =>
    Object.assign(
      {
        border: { display: false },
        grid: { color: C.grid, drawTicks: false },
        ticks: { padding: 10, maxTicksLimit: 6, callback: (v) => format(v) }
      },
      extra
    );
  const xAxis = () => ({
    border: { color: C.grid },
    grid: { display: false },
    ticks: { padding: 6, maxRotation: 0, autoSkipPadding: 10 }
  });

  // Modèles d'une série en barres et d'une série en ligne ; extra remplace un réglage.
  const bar = (label, data, color, extra) =>
    Object.assign(
      {
        label,
        data,
        backgroundColor: color,
        hoverBackgroundColor: color,
        maxBarThickness: 24,
        pointStyle: 'rectRounded',
        borderRadius: { topLeft: 6, topRight: 6 },
        borderSkipped: 'start'
      },
      extra
    );

  const line = (label, data, color, extra) =>
    Object.assign(
      {
        label,
        data,
        borderColor: color,
        backgroundColor: color,
        borderWidth: 2.5,
        tension: 0.35,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointBackgroundColor: color,
        pointHoverBackgroundColor: color,
        pointBorderColor: C.fond,
        pointHoverBorderColor: C.fond,
        pointHoverBorderWidth: 2,
        pointStyle: 'circle'
      },
      extra
    );

  // Un seul point visible, à la fin de la ligne
  const endDot = (n) => {
    const sizes = [];
    for (let i = 0; i < n; i++) sizes.push(i === n - 1 ? 5 : 0);
    return { pointRadius: sizes, pointBorderWidth: 2 };
  };

  // Dégradé bleu sous la ligne
  const wash = (ctx) => {
    const { chart } = ctx;
    if (!chart.chartArea) return 'transparent';
    const g = chart.ctx.createLinearGradient(0, chart.chartArea.top, 0, chart.chartArea.bottom);
    g.addColorStop(0, 'rgba(22,139,210,.24)');
    g.addColorStop(1, 'rgba(22,139,210,0)');
    return g;
  };

  // tip : texte de l'info-bulle. highlight : bleu vif pour les barres choisies, bleu clair pour les autres.
  const tip = (format) => ({
    callbacks: { label: (c) => ' ' + c.dataset.label + ' : ' + format(c.parsed.y) }
  });
  const highlight = (n, on) => {
    const colors = [];
    for (let i = 0; i < n; i++) colors.push(on.includes(i) ? C.brand : C.soft);
    return colors;
  };

  /* Analyse des dons (tableau de bord) : chiffres des filtres choisis */
  let ANALYSE = null;
  if (document.querySelector('[data-analyse]')) ANALYSE = analyserDons('annee', '');

  // Graphique rond : circulaire (pie) ou anneau (doughnut)
  const rond = (type, labels, data) => ({
    type,
    data: {
      labels: labels.map((texte) => window.t(texte)),
      datasets: [{ data, backgroundColor: [C.brand, C.sky, C.soft], borderColor: C.fond, borderWidth: 3 }]
    },
    options: {
      interaction: { mode: 'nearest', intersect: true },
      plugins: { legend: { display: true, position: 'bottom', labels: { usePointStyle: true, padding: 16 } } }
    }
  });

  /* Définition de chaque graphique -------------------------------------------- */
  const CHARTS = {
    // Statut des dons, en anneau
    statuts: () => rond('doughnut', ['Accepté', 'En attente', 'Refusé'], ANALYSE.statuts),

    // Façon de remettre le don, en cercle
    remises: () => rond('pie', Object.values(REMISES), ANALYSE.remises),

    // Dons par jour de la semaine, en radar
    jours: () => ({
      type: 'radar',
      data: {
        labels: ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'].map((texte) => window.t(texte)),
        datasets: [line(t('Donations'), ANALYSE.jours, C.brand, { fill: true, backgroundColor: 'rgba(22,139,210,.24)', tension: 0 })]
      },
      options: {
        scales: {
          r: {
            beginAtZero: true,
            grid: { color: C.grid },
            angleLines: { color: C.grid },
            pointLabels: { color: C.ink },
            ticks: { display: false }
          }
        }
      }
    }),

    // Dons par mois (tableau de bord et donations)
    monthly: () => ({
      type: 'bar',
      data: {
        labels: MONTHS,
        datasets: [
          bar(t('Montant'), DATA.amount, highlight(12, [best(DATA.amount)]), {
            hoverBackgroundColor: C.brand
          })
        ]
      },
      options: {
        layout: { padding: { top: 22 } },
        plugins: { tooltip: tip(dh), directLabels: { format: (v) => compact(v), only: [best(DATA.amount)] } },
        scales: { x: xAxis(), y: yAxis(compact, { beginAtZero: true }) }
      }
    }),

    // Dons par année
    annual: () => ({
      type: 'bar',
      data: {
        labels: DATA.years,
        datasets: [
          bar(t('Montant'), DATA.annual, highlight(DATA.annual.length, [DATA.annual.length - 1]), {
            hoverBackgroundColor: C.brand
          })
        ]
      },
      options: {
        layout: { padding: { top: 22 } },
        plugins: { tooltip: tip(dh), directLabels: { format: (v) => compact(v) } },
        scales: { x: xAxis(), y: Object.assign(yAxis(compact, { beginAtZero: true }), { display: false }) }
      }
    }),

    // Nombre total de donateurs, mois après mois
    donorGrowth: () => ({
      type: 'line',
      data: {
        labels: MONTHS,
        datasets: [
          line(
            t('Donateurs'),
            DATA.donors,
            C.brand,
            Object.assign({ fill: true, backgroundColor: wash }, endDot(12))
          )
        ]
      },
      options: {
        layout: { padding: { top: 24, right: 10 } },
        plugins: { tooltip: tip(fmt), directLabels: { format: fmt, only: [11], align: 'right' } },
        scales: { x: xAxis(), y: yAxis(fmt) }
      }
    }),

    // Dons par jour du mois choisi (rapports)
    daily: () => ({
      type: 'bar',
      data: {
        labels: DATA.dayLabels,
        datasets: [
          bar(t('Collecté'), DATA.daily, highlight(DATA.daily.length, [best(DATA.daily)]), {
            hoverBackgroundColor: C.brand
          })
        ]
      },
      options: {
        layout: { padding: { top: 22 } },
        plugins: {
          tooltip: {
            callbacks: { title: (items) => t('Jour') + ' ' + items[0].label, label: tip(dh).callbacks.label }
          },
          directLabels: { format: (v) => (v ? fmt(v) : ''), only: [best(DATA.daily)] }
        },
        scales: { x: xAxis(), y: yAxis(compact, { beginAtZero: true }) }
      }
    }),

    // Année choisie comparée à l'année précédente (rapports)
    compare: () => ({
      type: 'line',
      data: {
        labels: MONTHS,
        datasets: [
          line(
            String(DATA.year),
            DATA.amount,
            C.brand,
            Object.assign({ fill: true, backgroundColor: wash }, endDot(12))
          ),
          line(
            String(DATA.year - 1),
            DATA.amountPrev,
            C.sky,
            Object.assign({ borderDash: [6, 5] }, endDot(12))
          )
        ]
      },
      options: {
        layout: { padding: { top: 22, right: 10 } },
        plugins: { tooltip: tip(dh), directLabels: { format: fmt, only: [11], align: 'right' } },
        scales: { x: xAxis(), y: yAxis(compact, { beginAtZero: true }) }
      }
    }),

    // Nouvelles inscriptions par mois (donateurs)
    newDonors: () => ({
      type: 'bar',
      data: { labels: MONTHS, datasets: [bar(t('Nouveaux donateurs'), DATA.newDonors, C.brand)] },
      options: {
        layout: { padding: { top: 22 } },
        plugins: { tooltip: tip(fmt), directLabels: { format: fmt, only: [best(DATA.newDonors)] } },
        scales: { x: xAxis(), y: yAxis(fmt, { beginAtZero: true }) }
      }
    }),

    // Donateurs par ville, en barres horizontales
    cities: () => ({
      type: 'bar',
      data: {
        labels: DATA.cities,
        datasets: [
          bar(t('Donateurs'), DATA.cityDonors, C.brand, {
            borderRadius: { topRight: 6, bottomRight: 6 },
            maxBarThickness: 18
          })
        ]
      },
      options: {
        indexAxis: 'y',
        animations: reduced ? {} : { x: { type: 'number', duration: 1100, easing: 'easeOutQuart' } },
        layout: { padding: { right: 44 } },
        plugins: {
          tooltip: { callbacks: { label: (c) => ' ' + fmt(c.parsed.x) + ' ' + t('donateurs') } },
          directLabels: { format: fmt }
        },
        scales: {
          x: { display: false, beginAtZero: true },
          y: { border: { display: false }, grid: { display: false }, ticks: { color: C.navy, padding: 6 } }
        }
      }
    })
  };

  /* Rendu au défilement : chaque graphique se dessine quand il devient visible */
  const instances = {};
  const render = (canvas) => {
    const key = canvas.dataset.chart;
    instances[key] = new window.Chart(canvas, CHARTS[key]());
  };

  const start = () => {
    if (reduced || !('IntersectionObserver' in window)) return canvases.forEach(render);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          render(e.target);
        });
      },
      { threshold: 0.25 }
    );
    canvases.forEach((c) => io.observe(c));
  };

  /* Attend la fin de l'intro pour que l'animation des graphiques soit vue. */
  const intro = document.getElementById('intro');
  setTimeout(start, intro && !reduced ? 1900 : 350);

  /* Mode clair ou sombre : les graphiques déjà affichés sont redessinés avec les nouvelles couleurs. */
  document.addEventListener('theme', () => {
    choisirCouleurs();
    D.color = C.ink;
    canvases.forEach((canvas) => {
      const chart = instances[canvas.dataset.chart];
      if (!chart) return;
      chart.destroy();
      render(canvas);
    });
    // Le graphique mensuel garde le choix Montant ou Nombre.
    const choix = document.querySelector('[data-series][aria-pressed="true"]');
    if (choix) choix.click();
  });

  /* Filtres de l'analyse : les trois graphiques et le texte changent sans recharger la page */
  document.addEventListener('input', (e) => {
    const form = e.target.closest('[data-analyse]');
    if (!form) return;
    ANALYSE = analyserDons(form.elements.periode.value, form.elements.type.value);
    document.querySelector('[data-analyse-texte]').textContent = window.t(texteAnalyse(ANALYSE));
    for (const nom of ['statuts', 'remises', 'jours']) {
      if (!instances[nom]) continue;
      instances[nom].data.datasets[0].data = ANALYSE[nom];
      instances[nom].update();
    }
  });

  /* Bascule Montant / Nombre du graphique mensuel ------------------------------ */
  document.querySelectorAll('[data-series]').forEach((btn) => {
    // Remplace les données du graphique sans recharger la page
    btn.addEventListener('click', () => {
      btn.parentElement
        .querySelectorAll('button')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const chart = instances.monthly;
      if (!chart) return;
      const isCount = btn.dataset.series === 'count';
      const list = isCount ? DATA.count : DATA.amount;
      chart.data.datasets[0].data = list;
      chart.data.datasets[0].backgroundColor = highlight(12, [best(list)]);
      chart.options.plugins.directLabels.only = [best(list)];
      chart.data.datasets[0].label = t(isCount ? 'Donations' : 'Montant');
      chart.options.plugins.tooltip.callbacks.label = (c) =>
        ' ' + c.dataset.label + ' : ' + (isCount ? fmt(c.parsed.y) : dh(c.parsed.y));
      chart.update();
    });
  });
})();
