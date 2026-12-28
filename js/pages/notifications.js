/* Notifications du donateur ou de l'administrateur, qui peut répondre directement. */

/** Une notification. L'élément concerné peut avoir été supprimé : la ligne reste affichée, sans statut. */
function ligne(x, admin) {
  const isGift = x.kind === 'don';
  const don = isGift ? trouver('donations', x.ref_id) : null;
  const account = isGift ? null : trouver('users', x.ref_id);
  const item = don || account;
  // L'administrateur voit aussi la remise et le message du don, ou les coordonnées du compte.
  let detail = '';
  if (admin && don) detail = REMISES[don.method] + (don.message ? ` : « ${don.message} »` : '');
  if (admin && account) detail = `${account.type}, ${account.email}, ${account.phone}`;
  // En attente : les boutons Accepter et Refuser. Déjà traité : le statut.
  let answer = '';
  if (admin && item) {
    const nom = isGift ? 'DON-' + x.ref_id : account.name;
    answer = `<div>${item.status === 'en_attente' ? decide(x.kind, x.ref_id, nom) : badge(item.status)}</div>`;
  }
  return `<li class="card p-5 flex flex-wrap items-center gap-x-5 gap-y-4 ${x.read_at ? '' : 'card--new'}">
    ${house(don ? cats()[don.category].icon : isGift ? 'gift' : 'user-round')}
    <div class="grow basis-64 min-w-0">
      <p class="font-extrabold">${e(x.title)}</p>
      <p class="text-[14.5px] text-muted">${e(x.body)}</p>${detail ? `<p class="mt-1 text-[13.5px] text-muted break-words">${e(detail)}</p>` : ''}
    </div>
    <time class="text-[13.5px] text-muted whitespace-nowrap">${ago(x.created_at)}</time>${answer}
  </li>`;
}

page({
  role: 'tous',

  show(u) {
    const admin = u.role === 'admin';
    const count = unread(u.id);
    // Les 60 dernières notifications
    const list = db()
      .notifications.filter((x) => x.user_id === u.id)
      .sort((a, b) => b.id - a.id)
      .slice(0, 60);
    return app(
      'notifications',
      'Notifications',
      u,
      `
      <div data-enter class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight">Notifications</h1>
          <p class="mt-2 text-muted">${count ? `${count} non lue${count > 1 ? 's' : ''}` : 'Vous êtes à jour'}</p>
        </div>
        ${count ? `<form method="post"><button class="btn btn--line">${ic('check-check')}Tout marquer comme lu</button></form>` : ''}
      </div>
      ${list.length ? '' : `<div class="card">${emptyState('bell', admin ? 'Les nouveaux comptes et les nouveaux dons apparaîtront ici.' : 'Vous serez prévenu ici dès que l’équipe répond.')}</div>`}
      <ul class="space-y-3">${list.map((x) => ligne(x, admin)).join('')}</ul>`
    );
  },

  // Bouton « Tout marquer comme lu »
  send(values, u) {
    if (u)
      changer(() => {
        for (const x of db().notifications) {
          if (x.user_id === u.id && !x.read_at) x.read_at = dateTexte();
        }
      });
    go('notifications.html');
  }
});
