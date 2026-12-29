/* Petits éléments : icônes, étiquettes, avatars, liens en forme de bouton. */

// Statut enregistré => [couleur, icône, texte affiché]
const STATUTS = {
  en_attente: ['wait', 'clock', 'En attente'],
  actif: ['ok', 'circle-check', 'Actif'],
  accepte: ['ok', 'circle-check', 'Accepté'],
  refuse: ['off', 'circle-x', 'Refusé'],
  ouvert: ['ok', 'circle-check', 'Ouvert'],
  travaux: ['wait', 'clock', 'En travaux'],
  ferme: ['off', 'circle-x', 'Fermé']
};

/** Icône Lucide : la balise est remplacée par un dessin SVG dans interface/interface.js. */
function ic(name, classes = '') {
  return `<i data-lucide="${name}" class="${classes}" aria-hidden="true"></i>`;
}

/** Étiquette d'un statut : En attente, Actif, Accepté ou Refusé. */
function badge(status) {
  const color = STATUTS[status][0];
  const icon = STATUTS[status][1];
  const text = STATUTS[status][2];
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
  let count = '';
  if (/\d/.test(value)) count = ' data-count';
  // Un texte long est écrit plus petit.
  let taille = 'text-[32px]';
  if (value.length > 10) taille = 'text-[25px]';
  return `<div data-stat><article data-tilt class="card card--hover h-full p-5 sm:p-6"><div class="flex items-start justify-between gap-3">${house(icon)}${mark}</div>
    <p class="mt-4 text-[14.5px] font-semibold text-muted">${label}</p>
    <p class="mt-1 ${taille} leading-tight font-extrabold tracking-tight whitespace-nowrap"${count}>${value}</p>
    <p class="mt-3 text-[13.5px] text-muted">${desc}</p></article></div>`;
}

/** Grille qui réunit une liste de cartes kpi(). */
function kpis(cards) {
  return `<section aria-label="Chiffres clés" class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">${cards.join('')}</section>`;
}

/** Évolution en % entre deux valeurs ; null si la valeur précédente est 0. */
function growth(now, before) {
  if (before <= 0) return null;
  return Math.round((now / before - 1) * 100);
}

/** Grande bannière avec photo, titre, sous-titre et boutons. */
function banner(title, sub, image, actions = '', pos = 'center') {
  let boutons = '';
  if (actions) boutons = `<div class="mt-6 flex flex-wrap gap-3">${actions}</div>`;
  return `<section data-enter class="photo-hero on-dark rounded-[28px] px-6 sm:px-10 py-10 sm:py-14">
    <img class="photo-hero__img" src="${photo(image)}" alt="" style="object-position:${pos}"><div class="photo-hero__veil"></div>
    <div class="max-w-xl">
      <h1 class="text-3xl sm:text-[42px] leading-[1.12] font-extrabold tracking-tight">${title}</h1>
      <p class="mt-3 text-base sm:text-lg text-white/95 leading-relaxed">${sub}</p>${boutons}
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
  const types = Object.values(cats());

  // Un type masqué et sans aucun don n'est pas affiché.
  const rows = [];
  for (let i = 0; i < types.length; i++) {
    const montantType = data.categoryAmounts[i];
    if (montantType > 0 || types[i].active) {
      rows.push({ name: types[i].name, icon: types[i].icon, montant: montantType });
    }
  }
  // Le plus grand montant en premier
  rows.sort((a, b) => b.montant - a.montant);
  let max = 1;
  if (rows.length > 0 && rows[0].montant > 1) max = rows[0].montant;

  let list = '';
  for (const c of rows) {
    let part = 0;
    if (total > 0) part = Math.round((c.montant / total) * 100);
    // La barre la plus longue correspond au plus grand montant.
    const largeur = ((c.montant / max) * 100).toFixed(1);
    list += `<li class="flex items-center gap-4">${house(c.icon)}
    <div class="grow min-w-0">
      <div class="flex flex-wrap justify-between gap-x-3 text-[15px]"><b>${e(c.name)}</b><span class="tabular-nums whitespace-nowrap text-muted">${dh(c.montant)} <b class="inline-block w-11 text-end text-navy">${part}%</b></span></div>
      <div class="meter mt-2"><span data-fill style="width:${largeur}%"></span></div>
    </div>
  </li>`;
  }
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

/** Attributs ajoutés à un champ en erreur : le lecteur d'écran lit alors le message. */
function attributsErreur(name, error) {
  if (!error) return '';
  return ` aria-invalid="true" aria-describedby="${name}-err"`;
}

/** Message d'erreur rouge, sous un champ. */
function messageErreur(name, error) {
  if (!error) return '';
  return `<span class="block mt-1.5 text-sm font-semibold text-[#A32D28]" id="${name}-err">${e(error)}</span>`;
}

/** Champ de saisie avec libellé et message d'erreur. Type « password » : ajoute le bouton œil. */
function input(label, name, value = '', type = 'text', attrs = '', error = '') {
  let classes = 'field';
  if (error) classes += ' field--error';
  // Bouton œil : montre ou cache le mot de passe.
  let eye = '';
  if (type === 'password') {
    classes += ' !pe-12';
    eye = `<button type="button" class="absolute end-1 top-1 grid place-items-center w-11 h-[38px] text-muted" data-eye aria-label="Afficher le mot de passe">${ic('eye', 'w-5 h-5')}</button>`;
  }
  return `<div><label class="block mb-2 text-sm font-bold" for="${name}">${label}</label>
    <div class="relative"><input class="${classes}" id="${name}" name="${name}" type="${type}" value="${e(value)}" ${attrs}${attributsErreur(name, error)}>${eye}</div>${messageErreur(name, error)}
  </div>`;
}

/** Zone de texte sur plusieurs lignes. */
function textarea(label, name, value, attrs = '', error = '') {
  let classes = 'field';
  if (error) classes += ' field--error';
  return `<label class="block mb-2 text-sm font-bold" for="${name}">${label}</label><textarea class="${classes}" id="${name}" name="${name}" ${attrs}${attributsErreur(name, error)}>${e(value)}</textarea>${messageErreur(name, error)}`;
}

/** Liste déroulante. options : liste de [valeur, texte]. Le libellé est lu par les lecteurs d'écran. */
function select(name, options, current, label, classes = '') {
  let choix = '';
  for (const option of options) {
    const valeur = String(option[0]);
    let selected = '';
    if (valeur === String(current)) selected = ' selected';
    choix += `<option value="${e(valeur)}"${selected}>${e(option[1])}</option>`;
  }
  return `<label class="${classes}"><span class="sr-only">${label}</span><select class="field font-semibold" name="${name}">${choix}</select></label>`;
}

/** Liste déroulante avec un libellé visible. */
function choice(label, name, options, current) {
  return `<div><p class="mb-2 text-sm font-bold">${label}</p>${select(name, options, current, label, 'block')}</div>`;
}

/** Types de dons sous la forme [code, nom], pour select(). */
function catOptions() {
  const options = [];
  for (const type of Object.values(cats())) {
    options.push([type.code, type.name]);
  }
  return options;
}

/** Barre de recherche et de filtres au-dessus d'un tableau. Les filtres sont visibles dans l'adresse (GET). */
function filters(placeholder, selects) {
  return `<form method="get" data-filtres class="flex flex-wrap items-center gap-3"><label class="relative w-full sm:w-64"><span class="sr-only">Rechercher</span>${ic('search', 'absolute start-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-muted')}<input type="search" name="q" value="${e(get('q'))}" class="field !ps-11" placeholder="${placeholder}"></label>${selects}<button class="btn btn--primary">Filtrer</button></form>`;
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
  // Avec data-confirm, une fenêtre demande d'abord « Êtes-vous sûr ? ».
  let question = '';
  if (confirm) {
    let bouton = 'Refuser';
    if (decision === 'supprimer') bouton = 'Supprimer';
    question = ` data-confirm="${e(confirm)}" data-confirm-ok="${bouton}"`;
  }
  return `<form method="post" data-form="decision"${question}><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="id" value="${e(id)}"><input type="hidden" name="decision" value="${decision}"><button class="${classes}" aria-label="${e(label)}" title="${e(label)}">${inner}</button></form>`;
}

/** Boutons Accepter / Refuser pour un compte ou un don. compact : icônes seules, pour les tableaux. */
function decide(kind, id, label, compact = false) {
  let classeOui = 'btn btn--sm btn--primary';
  let classeNon = 'btn btn--sm btn--line';
  let texteOui = ic('check') + 'Accepter';
  let texteNon = ic('x') + 'Refuser';
  if (compact) {
    classeOui = 'icon-btn icon-btn--sm icon-btn--go';
    classeNon = 'icon-btn icon-btn--sm';
    texteOui = ic('check');
    texteNon = ic('x');
  }
  const oui = act(kind, id, 'accepter', classeOui, texteOui, 'Accepter : ' + label);
  const non = act(kind, id, 'refuser', classeNon, texteNon, 'Refuser : ' + label, `Refuser « ${label} » ?`);
  return `<span class="inline-flex gap-2">${oui}${non}</span>`;
}

/** Voir les détails, modifier et supprimer une ligne. */
function tools(kind, id, label, edit, confirm) {
  const voir = `<a class="icon-btn icon-btn--sm" href="details.html?type=${kind}&amp;id=${e(id)}" aria-label="${e('Voir : ' + label)}" title="Voir détails">${ic('eye')}</a>`;
  const modifier = `<a class="icon-btn icon-btn--sm" href="${e(edit)}" aria-label="${e('Modifier : ' + label)}" title="Modifier">${ic('pencil')}</a>`;
  const classes = 'icon-btn icon-btn--sm icon-btn--danger';
  const effacer = act(kind, id, 'supprimer', classes, ic('trash-2'), 'Supprimer : ' + label, confirm);
  return voir + modifier + effacer;
}

/* ====================================================================== */

/* Tableaux et pagination. */

/** Nombre de lignes par page, choisi par l'utilisateur : 10, 25 ou 50. */
function taillePage() {
  const taille = Number(get('taille'));
  if (taille === 25 || taille === 50) return taille;
  return 10;
}

/** Découpe une liste en pages. */
function paginer(rows) {
  const taille = taillePage();
  const last = Math.max(1, Math.ceil(rows.length / taille));
  // Numéro de page de l'adresse, ramené entre 1 et la dernière page
  let current = Number.parseInt(get('page'), 10) || 1;
  if (current < 1) current = 1;
  if (current > last) current = last;
  const debut = (current - 1) * taille;
  return { page: current, last: last, total: rows.length, rows: rows.slice(debut, debut + taille) };
}

/**
 * Trie une liste avec la colonne choisie dans l'adresse (?tri=nom&sens=desc).
 * colonnes : nom de la colonne => fonction qui lit sa valeur, par exemple { nom: (u) => u.name }.
 */
function trier(rows, colonnes) {
  const lire = colonnes[get('tri')];
  if (!lire) return rows;
  rows.sort((a, b) => {
    const x = lire(a);
    const y = lire(b);
    // Un texte se compare avec localeCompare (accents compris), un nombre avec une soustraction.
    if (typeof x === 'string') return x.localeCompare(y, 'fr');
    return x - y;
  });
  if (get('sens') === 'desc') rows.reverse();
  return rows;
}

/** Titre d'une colonne triable : un clic trie, un second clic inverse l'ordre. */
function colonneTriable(texte, colonne, classes = '') {
  let sens = 'asc';
  let icone = 'chevrons-up-down';
  if (get('tri') === colonne && get('sens') === 'desc') icone = 'chevron-down';
  if (get('tri') === colonne && get('sens') !== 'desc') {
    icone = 'chevron-up';
    sens = 'desc';
  }
  const params = new URLSearchParams(location.search);
  params.set('tri', colonne);
  params.set('sens', sens);
  params.delete('page');
  return `<th scope="col" class="${classes}"><a class="inline-flex items-center gap-1" href="${e('?' + params)}">${texte}${ic(icone, 'w-4 h-4')}</a></th>`;
}

/** Tableau et pagination d'une liste. */
function tableauEtPages(tableau, p, what) {
  return `<div class="overflow-x-auto">${tableau}</div>${pager(p, what)}`;
}

/** Zone remplacée à chaque recherche ou tri, sans recharger la page (interface/interface.js). */
function zoneListe() {
  return `<div id="liste">${PAGE.liste()}</div>`;
}

/** Pagination : « 1 à 10 sur 250 », lignes par page et numéros. Les filtres sont conservés. anchor : partie de la page où revenir. */
function pager(p, what, anchor = '') {
  const current = p.page;
  const last = p.last;
  const total = p.total;
  const taille = taillePage();
  // Adresse d'une page : les filtres actuels, avec un autre numéro
  function url(numero) {
    const params = new URLSearchParams(location.search);
    params.set('page', numero);
    return e('?' + params + anchor);
  }
  let premier = 0;
  if (total > 0) premier = (current - 1) * taille + 1;
  const dernier = Math.min(current * taille, total);
  let tailles = '';
  for (const nombre of [10, 25, 50]) {
    let selected = '';
    if (nombre === taille) selected = ' selected';
    tailles += `<option value="${nombre}"${selected}>${nombre} par page</option>`;
  }
  let html = `<div class="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-6 py-4 border-t border-line">
    <p class="text-sm text-muted">${n(premier)} à ${n(dernier)} sur ${n(total)} ${what}</p>
    <label><span class="sr-only">Lignes par page</span><select class="field font-semibold" data-taille="${anchor}">${tailles}</select></label>`;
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
    const classes = 'grid place-items-center min-w-[44px] h-11 rounded-xl text-sm font-bold transition';
    if (i === current) {
      html += `<a href="${url(i)}" class="${classes} bg-brand text-white" aria-current="page">${i}</a>`;
    } else {
      html += `<a href="${url(i)}" class="${classes} hover:bg-brand-soft">${i}</a>`;
    }
    precedent = i;
  }
  if (current < last)
    html += `<a class="icon-btn" href="${url(current + 1)}" aria-label="Page suivante">${ic('chevron-right')}</a>`;
  return html + '</nav></div>';
}

/**
 * Tableau des dons, avec accepter, refuser, modifier et supprimer. Les attributs data-label servent de titres
 * sur téléphone, où chaque ligne devient une fiche. triable : true pour trier avec les titres.
 */
function donationsTable(rows, triable = false) {
  if (rows.length === 0) return emptyState('gift', 'Aucun don ne correspond à cette recherche.');
  let lines = '';
  for (const r of rows) {
    const u = trouver('users', r.user_id);
    const ref = 'DON-' + r.id;
    // Accepter et refuser : seulement pour un don en attente
    let reponse = '';
    if (r.status === 'en_attente') reponse = decide('don', r.id, ref, true);
    const question = `Supprimer définitivement le don ${ref} de ${dh(r.amount)} ?`;
    const boutons = reponse + tools('don', r.id, ref, 'donation.html?id=' + r.id, question);
    lines += `<tr>
      <td class="lead">${person(u.name, u.email)}</td>
      <td data-label="Référence" class="font-semibold whitespace-nowrap tabular-nums">${ref}</td>
      <td data-label="Type">${catPill(r.category)}</td>
      <td data-label="Montant" class="num font-extrabold">${dh(r.amount)}</td>
      <td data-label="Date" class="whitespace-nowrap text-muted">${fdate(r.created_at)}</td>
      <td data-label="Statut">${badge(r.status)}</td><td data-label="Actions" class="num"><span class="inline-flex justify-end gap-2">${boutons}</span></td></tr>`;
  }
  let titres = `<th scope="col">Donateur</th>
        <th scope="col">Référence</th>
        <th scope="col">Type de don</th>
        <th scope="col" class="num">Montant</th>
        <th scope="col">Date</th>
        <th scope="col">Statut</th>`;
  if (triable) {
    titres =
      colonneTriable('Donateur', 'donateur') +
      colonneTriable('Référence', 'reference') +
      colonneTriable('Type de don', 'type') +
      colonneTriable('Montant', 'montant', 'num') +
      colonneTriable('Date', 'date') +
      colonneTriable('Statut', 'statut');
  }
  return `<table class="table table--stack">
    <thead>
      <tr>
        ${titres}
        <th scope="col" class="num">Actions</th>
      </tr>
    </thead>
    <tbody>${lines}</tbody>
  </table>`;
}
