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
