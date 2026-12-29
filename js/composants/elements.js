/* Petits éléments : icônes, étiquettes, avatars, liens en forme de bouton. */

const STATUTS = {
  en_attente: ['wait', 'clock', 'En attente'],
  actif: ['ok', 'circle-check', 'Actif'],
  accepte: ['ok', 'circle-check', 'Accepté'],
  refuse: ['off', 'circle-x', 'Refusé']
};

/** Icône Lucide : la balise est remplacée par un dessin SVG dans interface/interface.js. */
function ic(name, classes = '') {
  return `<i data-lucide="${name}" class="${classes}" aria-hidden="true"></i>`;
}

/** Étiquette d'un statut : En attente, Actif, Accepté ou Refusé. */
function badge(status) {
  const [color, icon, text] = STATUTS[status];
  return `<span class="badge badge--${color}">${ic(icon)}${text}</span>`;
}

/** Icône placée dans une petite maison, comme le toit du logo. */
function house(icon, color = BLEU) {
  return `<span class="house" style="--c:${color}">${ic(icon)}</span>`;
}

/** Rond avec les initiales du nom. La couleur dépend du nom, donc elle reste la même partout. */
function avatar(name, size = 'w-11 h-11 text-sm') {
  const couleurs = ['#D9EEFC', '#A8D8F5', '#69B9EC'];
  const color = couleurs[crc32(new TextEncoder().encode(name)) % 3];
  // Première lettre des deux premiers mots : « Salma Bennani » donne SB
  const mots = name.trim().split(/\s+/);
  let initiales = mots[0].charAt(0);
  if (mots.length > 1) initiales += mots[1].charAt(0);
  return `<span class="${size} shrink-0 grid place-items-center rounded-full font-extrabold" style="background:${color};color:#123F5F" aria-hidden="true">${e(initiales.toUpperCase())}</span>`;
}

/** Avatar + nom + email (ou ville), pour les tableaux et les listes. */
function person(name, sub) {
  return `<span class="flex items-center gap-3">${avatar(name)}<span class="min-w-0"><b class="block font-bold">${e(name)}</b><span class="block text-[13.5px] text-muted truncate max-w-[210px] md:max-w-[172px]" title="${e(sub)}">${e(sub)}</span></span></span>`;
}

/** Icône et nom d'un type de don. */
function catPill(code) {
  const c = cats()[code];
  return `<span class="inline-flex items-center gap-2.5 font-semibold"><span class="w-8 h-8 shrink-0 grid place-items-center rounded-[10px] bg-brand-soft text-brand">${ic(c.icon, 'w-4 h-4')}</span>${e(c.name)}</span>`;
}

/** Lien présenté comme un bouton. */
function btnLink(text, href, classes = 'btn--light', icon = 'arrow-right') {
  return `<a class="btn ${classes}" href="${e(href)}">${text}${ic(icon, 'move')}</a>`;
}

/** Bouton de téléchargement (voir files dans outils/page.js). */
function btnExport(text, file, classes, icon) {
  return `<button type="button" class="btn ${classes}" data-export="${file}">${text}${ic(icon, 'move')}</button>`;
}

/** Message affiché quand une liste est vide. */
function emptyState(icon, text) {
  return `<div class="grid justify-items-center gap-3 text-center px-6 py-14">${house(icon)}
  <p class="max-w-sm text-muted">${text}</p>
</div>`;
}

/* ====================================================================== */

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

/* ====================================================================== */

/* Formulaires : champs, listes, filtres et petits boutons d'action. */

/** Champ de saisie avec libellé et message d'erreur. Type « password » : ajoute le bouton œil. */
function input(label, name, value = '', type = 'text', attrs = '', error = '') {
  const message = error
    ? `<span class="block mt-1.5 text-sm font-semibold text-[#A32D28]" id="${name}-err">${e(error)}</span>`
    : '';
  const eye =
    type === 'password'
      ? `<button type="button" class="absolute end-1 top-1 grid place-items-center w-11 h-[38px] text-muted" data-eye aria-label="Afficher le mot de passe">${ic('eye', 'w-5 h-5')}</button>`
      : '';
  return `<div><label class="block mb-2 text-sm font-bold" for="${name}">${label}</label>
    <div class="relative"><input class="field${error ? ' field--error' : ''}${eye ? ' !pe-12' : ''}" id="${name}" name="${name}" type="${type}" value="${e(value)}" ${attrs}${error ? ` aria-invalid="true" aria-describedby="${name}-err"` : ''}>${eye}</div>${message}
  </div>`;
}

/** Zone de texte sur plusieurs lignes. */
function textarea(label, name, value, attrs = '', error = '') {
  return `<label class="block mb-2 text-sm font-bold" for="${name}">${label}</label><textarea class="field${error ? ' field--error' : ''}" id="${name}" name="${name}" ${attrs}${error ? ` aria-invalid="true" aria-describedby="${name}-err"` : ''}>${e(value)}</textarea>${error ? `<span class="block mt-1.5 text-sm font-semibold text-[#A32D28]" id="${name}-err">${e(error)}</span>` : ''}`;
}

/** Liste déroulante. options : liste de [valeur, texte]. Le libellé est lu par les lecteurs d'écran. */
function select(name, options, current, label, classes = '') {
  return `<label class="${classes}"><span class="sr-only">${label}</span><select class="field font-semibold" name="${name}">${options.map(([v, text]) => `<option value="${e(v)}"${String(v) === String(current) ? ' selected' : ''}>${e(text)}</option>`).join('')}</select></label>`;
}

/** Liste déroulante avec un libellé visible. */
function choice(label, name, options, current) {
  return `<div><p class="mb-2 text-sm font-bold">${label}</p>${select(name, options, current, label, 'block')}</div>`;
}

/** Types de dons sous la forme [code, nom], pour select(). */
function catOptions() {
  return Object.values(cats()).map((c) => [c.code, c.name]);
}

/** Barre de recherche et de filtres au-dessus d'un tableau. Les filtres sont visibles dans l'adresse (GET). */
function filters(placeholder, selects) {
  return `<form method="get" class="flex flex-wrap items-center gap-3"><label class="relative w-full sm:w-64"><span class="sr-only">Rechercher</span>${ic('search', 'absolute start-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-muted')}<input type="search" name="q" value="${e(get('q'))}" class="field !ps-11" placeholder="${placeholder}"></label>${selects}<button class="btn btn--primary">Filtrer</button></form>`;
}

/** En-tête des fiches de création et de modification. */
function formHead(title, sub, back, backText) {
  return `<div data-enter><a class="inline-flex items-center gap-2 min-h-[44px] text-sm font-bold link" href="${back}">${ic('arrow-left', 'w-4 h-4')}${backText}</a>
    <h1 class="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight">${title}</h1>
    <p class="mt-2 text-muted">${sub}</p>
  </div>`;
}

/** Boutons « Enregistrer » et « Annuler » d'une fiche. */
function formButtons(back) {
  return `<div class="mt-7 flex flex-wrap gap-3"><button class="btn btn--primary">${ic('check')}Enregistrer</button><a class="btn btn--line" href="${back}">Annuler</a></div>`;
}

/** Petit formulaire d'une décision (voir decider dans outils/comptes.js), avec confirmation facultative. */
function act(kind, id, decision, classes, inner, label, confirm = '') {
  return `<form method="post" data-form="decision"${confirm ? ` data-confirm="${e(confirm)}" data-confirm-ok="${decision === 'supprimer' ? 'Supprimer' : 'Refuser'}"` : ''}><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="id" value="${e(id)}"><input type="hidden" name="decision" value="${decision}"><button class="${classes}" aria-label="${e(label)}" title="${e(label)}">${inner}</button></form>`;
}

/** Boutons Accepter / Refuser pour un compte ou un don. compact : icônes seules, pour les tableaux. */
function decide(kind, id, label, compact = false) {
  const yes = compact
    ? ['icon-btn icon-btn--sm icon-btn--go', ic('check')]
    : ['btn btn--sm btn--primary', ic('check') + 'Accepter'];
  const no = compact ? ['icon-btn icon-btn--sm', ic('x')] : ['btn btn--sm btn--line', ic('x') + 'Refuser'];
  return `<span class="inline-flex gap-2">${act(kind, id, 'accepter', ...yes, `Accepter : ${label}`)}${act(kind, id, 'refuser', ...no, `Refuser : ${label}`, `Refuser « ${label} » ?`)}</span>`;
}

/** Modifier et supprimer une ligne. */
function tools(kind, id, label, edit, confirm) {
  return `<a class="icon-btn icon-btn--sm" href="${e(edit)}" aria-label="${e(`Modifier : ${label}`)}" title="Modifier">${ic('pencil')}</a>${act(kind, id, 'supprimer', 'icon-btn icon-btn--sm icon-btn--danger', ic('trash-2'), `Supprimer : ${label}`, confirm)}`;
}

/* ====================================================================== */

/* Tableaux et pagination. */

/** Découpe une liste en pages de 10 lignes. */
function paginer(rows) {
  const last = Math.max(1, Math.ceil(rows.length / 10));
  // Numéro de page de l'adresse, ramené entre 1 et la dernière page
  let current = Number.parseInt(get('page'), 10) || 1;
  if (current < 1) current = 1;
  if (current > last) current = last;
  const debut = (current - 1) * 10;
  return { page: current, last: last, total: rows.length, rows: rows.slice(debut, debut + 10) };
}

/** Pagination : « 1 à 10 sur 250 » et numéros de page. Les filtres sont conservés. anchor : partie de la page où revenir. */
function pager(p, what, anchor = '') {
  const current = p.page;
  const last = p.last;
  const total = p.total;
  const url = (numero) => {
    const params = new URLSearchParams(location.search);
    params.set('page', numero);
    return e('?' + params + anchor);
  };
  const premier = total ? (current - 1) * 10 + 1 : 0;
  const dernier = Math.min(current * 10, total);
  let html = `<div class="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-6 py-4 border-t border-line">
    <p class="text-sm text-muted">${n(premier)} à ${n(dernier)} sur ${n(total)} ${what}</p>`;
  if (last === 1) return html + '</div>';
  html += '<nav class="flex items-center gap-1" aria-label="Pagination">';
  if (current > 1)
    html += `<a class="icon-btn" href="${url(current - 1)}" aria-label="Page précédente">${ic('chevron-left')}</a>`;
  // Numéros affichés : la première page, la dernière, et celles autour de la page actuelle
  let precedent = 0;
  for (let i = 1; i <= last; i++) {
    const proche = Math.abs(i - current) <= 1;
    if (i !== 1 && i !== last && !proche) continue;
    if (i > precedent + 1) html += '<span class="px-1 text-muted">…</span>';
    html += `<a href="${url(i)}" class="grid place-items-center min-w-[44px] h-11 rounded-xl text-sm font-bold transition ${i === current ? 'bg-brand text-white" aria-current="page' : 'hover:bg-brand-soft'}">${i}</a>`;
    precedent = i;
  }
  if (current < last)
    html += `<a class="icon-btn" href="${url(current + 1)}" aria-label="Page suivante">${ic('chevron-right')}</a>`;
  return html + '</nav></div>';
}

/**
 * Tableau des dons, avec accepter, refuser, modifier et supprimer. Les attributs data-label servent de titres
 * sur téléphone, où chaque ligne devient une fiche.
 */
function donationsTable(rows) {
  if (!rows.length) return emptyState('gift', 'Aucun don ne correspond à cette recherche.');
  const lines = rows
    .map((r) => {
      const u = trouver('users', r.user_id);
      const ref = 'DON-' + r.id;
      return (
        `<tr>
      <td class="lead">${person(u.name, u.email)}</td>
      <td data-label="Référence" class="font-semibold whitespace-nowrap tabular-nums">${ref}</td>
      <td data-label="Type">${catPill(r.category)}</td>
      <td data-label="Montant" class="num font-extrabold">${dh(r.amount)}</td>
      <td data-label="Date" class="whitespace-nowrap text-muted">${fdate(r.created_at)}</td>
      <td data-label="Statut">${badge(r.status)}</td>` +
        `<td data-label="Actions" class="num"><span class="inline-flex justify-end gap-2">${r.status === 'en_attente' ? decide('don', r.id, ref, true) : ''}${tools('don', r.id, ref, 'donation.html?id=' + r.id, `Supprimer définitivement le don ${ref} de ${dh(r.amount)} ?`)}</span></td></tr>`
      );
    })
    .join('');
  return `<table class="table table--stack">
    <thead>
      <tr>
        <th scope="col">Donateur</th>
        <th scope="col">Référence</th>
        <th scope="col">Type de don</th>
        <th scope="col" class="num">Montant</th>
        <th scope="col">Date</th>
        <th scope="col">Statut</th>
        <th scope="col" class="num">Actions</th>
      </tr>
    </thead>
    <tbody>${lines}</tbody>
  </table>`;
}
