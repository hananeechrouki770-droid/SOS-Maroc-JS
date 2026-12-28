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

/** Petit formulaire d'une décision (voir decider dans outils/notifications.js), avec confirmation facultative. */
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
