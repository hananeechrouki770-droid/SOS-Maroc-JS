/* Cartes : chiffres clés, bannières, graphiques, répartition et panneaux. */

/** Carte d'un chiffre clé : titre, valeur, description, icône, et évolution en % (facultative). */
function kpi(label, value, desc, icon, trend = null) {
  let mark = '';
  if (trend !== null && trend >= 0)
    mark = `<span class="badge badge--ok">${ic('trending-up')}+${trend}%</span>`;
  if (trend !== null && trend < 0)
    mark = `<span class="badge badge--mute">${ic('trending-down')}${trend}%</span>`;
  // Seul un nombre est animé par le compteur d'animations.js.
  const count = /\d/.test(value) ? ' data-count' : '';
  return `<div data-stat><article data-tilt class="card card--hover h-full p-5 sm:p-6"><div class="flex items-start justify-between gap-3">${house(icon)}${mark}</div>
    <p class="mt-4 text-[14.5px] font-semibold text-muted">${label}</p>
    <p class="mt-1 ${value.length > 10 ? 'text-[25px]' : 'text-[32px]'} leading-tight font-extrabold tracking-tight whitespace-nowrap"${count}>${value}</p>
    <p class="mt-3 text-[13.5px] text-muted">${desc}</p></article></div>`;
}

/** Grille qui réunit plusieurs cartes kpi(). */
function kpis(...cards) {
  return `<section aria-label="Chiffres clés" class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">${cards.join('')}</section>`;
}

/** Évolution en % entre deux valeurs ; null si la valeur précédente est 0. */
function growth(now, before) {
  if (before <= 0) return null;
  return Math.round((now / before - 1) * 100);
}

/** Grande bannière avec photo, titre, sous-titre et boutons. */
function banner(title, sub, image, actions = '', pos = 'center') {
  return `<section data-enter class="photo-hero on-dark rounded-[28px] px-6 sm:px-10 py-10 sm:py-14">
    <img class="photo-hero__img" src="${photo(image)}" alt="" style="object-position:${pos}"><div class="photo-hero__veil"></div>
    <div class="max-w-xl">
      <h1 class="text-3xl sm:text-[42px] leading-[1.12] font-extrabold tracking-tight">${title}</h1>
      <p class="mt-3 text-base sm:text-lg text-white/95 leading-relaxed">${sub}</p>${actions ? `<div class="mt-6 flex flex-wrap gap-3">${actions}</div>` : ''}
    </div></section>`;
}

/** Carte d'un graphique. key est le nom du graphique dans interface/charts.js, qui le dessine dans le canvas. */
function chart(key, title, sub, height = 'h-[300px]', extra = '', wrap = '') {
  return `<article data-aos="fade-up" class="min-w-0 ${wrap}">
    <div class="card card--hover h-full p-5 sm:p-7">
      <div class="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h2 class="text-lg font-extrabold">${title}</h2>
          <p class="mt-1 text-sm text-muted">${sub}</p>
        </div>${extra}
      </div>
      <div class="chart-box ${height}"><canvas data-chart="${key}" role="img" aria-label="${title}. ${sub}"></canvas></div>
    </div>
  </article>`;
}

/** Répartition par type de don : barres classées, avec montant et part. */
function breakdown(data, sub) {
  const total = somme(data.categoryAmounts);
  const max = Math.max(1, ...data.categoryAmounts);
  // Un type masqué et sans aucun don n'est pas affiché. v : montant du type.
  const rows = [];
  Object.values(cats()).forEach((c, i) => {
    const v = data.categoryAmounts[i];
    if (v || c.active) rows.push({ name: c.name, icon: c.icon, v: v });
  });
  rows.sort((a, b) => b.v - a.v);
  const list = rows
    .map(
      (c) => `<li class="flex items-center gap-4">${house(c.icon)}
    <div class="grow min-w-0">
      <div class="flex flex-wrap justify-between gap-x-3 text-[15px]"><b>${e(c.name)}</b><span class="tabular-nums whitespace-nowrap text-muted">${dh(c.v)} <b class="inline-block w-11 text-end text-navy">${total ? Math.round((c.v / total) * 100) : 0}%</b></span></div>
      <div class="meter mt-2"><span data-fill style="width:${((c.v / max) * 100).toFixed(1)}%"></span></div>
    </div>
  </li>`
    )
    .join('');
  return `<article data-aos="fade-up" class="min-w-0">
    <div class="card card--hover h-full p-5 sm:p-7 flex flex-col">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold">Répartition des dons</h2>
          <p class="mt-1 text-sm text-muted">${sub}</p>
        </div><b class="text-2xl font-extrabold tracking-tight" data-count>${dh(total)}</b>
      </div>
      <ul class="mt-6 grow flex flex-col justify-between gap-4">${list}</ul>
    </div>
  </article>`;
}

/** Panneau avec titre, outils (filtres ou bouton), contenu (souvent un tableau) et pied (pagination). */
function panel(title, sub, tools, inner, foot = '') {
  return `<section data-aos="fade-up">
    <div class="card overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-5 p-5 sm:p-6">
        <div>
          <h2 class="text-lg font-extrabold">${title}</h2>
          <p class="mt-1 text-sm text-muted">${sub}</p>
        </div>${tools}
      </div>
      <div class="overflow-x-auto">${inner}</div>${foot}
    </div>
  </section>`;
}
