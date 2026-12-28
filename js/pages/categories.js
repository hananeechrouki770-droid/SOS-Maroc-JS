/* Types de dons : une carte par type, avec ses chiffres de l'année. */

page({
  role: 'admin',

  show(u) {
    const y = statsYear();
    const year = parType(db().donations.filter((d) => d.status === 'accepte' && annee(d) === y));
    const total = somme(year.categoryAmounts);
    const cards = Object.values(cats())
      .map((c, i) => {
        const amount = year.categoryAmounts[i];
        const part = total ? Math.round((amount / total) * 100) : 0;
        return `<div data-aos="fade-up"><article class="photo-card card card--hover h-full overflow-hidden flex flex-col">
        <div class="relative h-52 overflow-hidden"><img src="${photo(c.image)}" alt="" class="w-full h-full object-cover" loading="lazy">${c.active ? '' : `<span class="badge badge--mute absolute top-4 start-4">${ic('eye-off')}Masqué</span>`}</div>
        <div class="relative p-6 pt-0 flex flex-col grow">
          <div class="flex items-end justify-between"><span class="-mt-7 mb-4 w-14 h-14 grid place-items-center rounded-2xl text-white bg-brand ring-4 ring-white">${ic(c.icon, 'w-6 h-6')}</span><span class="flex gap-2 mb-4">${tools('type', c.code, c.name, 'category.html?code=' + c.code, `Supprimer le type « ${c.name} » ?`)}</span></div>
          <h2 class="text-xl font-extrabold">${e(c.name)}</h2><p class="mt-2 mb-6 text-[14.5px] leading-relaxed text-muted">${e(c.description)}</p>
          <div class="mt-auto pt-5 border-t border-line">
            <div class="flex justify-between text-sm"><span class="text-muted">${n(year.categoryCounts[i])} dons acceptés</span><b>${dh(amount)}</b></div>
            <div class="meter mt-3"><span data-fill style="width:${part}%"></span></div>
            <p class="mt-3 flex justify-between text-[13.5px] text-muted">${part}% de la valeur en ${y}<a class="font-bold link" href="donations.html?type=${c.code}">Voir les dons</a></p>
          </div></div>
      </article></div>`;
      })
      .join('');
    return app(
      'categories',
      'Types de dons',
      u,
      banner(
        'Types de dons',
        'Les façons d’aider proposées aux donateurs.',
        'don-scolaire.jpg',
        btnLink('Ajouter un type', 'category.html', 'btn--sun', 'plus') +
          btnLink('Voir la répartition', 'reports.html#repartition', 'btn--ghost')
      ) + `<section class="grid md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">${cards}</section>`
    );
  }
});
