/* Types de dons : une carte par type, avec ses chiffres de l'année. */

page('categories', {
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

/* ====================================================================== */

/* Fiche d'un type de don : création, ou modification avec ?code=… */

// Icônes Lucide proposées dans le formulaire
const ICONES = [
  'banknote',
  'apple',
  'graduation-cap',
  'heart-pulse',
  'shirt',
  'package-open',
  'gift',
  'book-open',
  'bed',
  'bus',
  'laptop',
  'music',
  'palette',
  'sprout',
  'toy-brick',
  'volleyball'
];

/** Réduit la photo choisie et la transforme en texte « data: », le seul format que localStorage peut garder. */
async function lirePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)
    return null;
  try {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 900 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const pen = canvas.getContext('2d');
    // Fond blanc pour les images transparentes
    pen.fillStyle = '#FFFFFF';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    // Le fichier n'est pas une vraie image.
    return null;
  }
}

page('category', {
  role: 'admin',

  show(u) {
    const code = get('code');
    const row = cats()[code];
    if (code && !row) {
      flash('Ce type de don n’existe plus.', false);
      return go('categories.html');
    }
    const { values, errors: err } = saisie();
    // Valeurs de départ, puis celles du type existant (row), puis la dernière saisie (values)
    const v = { name: '', description: '', icon: 'gift', active: 1, ...row, ...values };
    return app(
      'categories',
      row ? 'Modifier un type' : 'Nouveau type',
      u,
      formHead(
        row ? e(row.name) : 'Nouveau type de don',
        'Visible sur la page d’accueil et dans le formulaire des donateurs.',
        'categories.html',
        'Tous les types'
      ) +
        `
      <form method="post" data-aos="fade-up" class="card p-5 sm:p-8" novalidate>
        <div class="grid md:grid-cols-2 gap-5">
          ${input('Nom', 'name', v.name, 'text', 'maxlength="60"', err.name)}${choice(
            'Visibilité',
            'active',
            [
              ['1', 'Visible'],
              ['0', 'Masqué']
            ],
            v.active
          )}
          <div class="md:col-span-2">${input('Description', 'description', v.description, 'text', 'maxlength="255"', err.description)}</div>
          <fieldset class="md:col-span-2">
            <legend class="mb-2 text-sm font-bold">Icône</legend>
            <div class="flex flex-wrap gap-2">${ICONES.map((i) => `<label class="icon-pick"><input type="radio" class="sr-only" name="icon" value="${i}" aria-label="${i}"${v.icon === i ? ' checked' : ''}>${ic(i)}</label>`).join('')}</div>
          </fieldset>
          <div class="md:col-span-2 flex flex-wrap items-end gap-5">${row ? `<img class="w-36 h-24 object-cover rounded-2xl" src="${photo(row.image)}" alt="Photo actuelle">` : ''}
            <div class="grow">${input(row ? 'Changer la photo (facultatif)' : 'Photo', 'image', '', 'file', 'accept="image/jpeg,image/png,image/webp"', err.image)}</div>
          </div>
        </div>${formButtons('categories.html')}</form>`
    );
  },

  async send(v, u) {
    if (!u || u.role !== 'admin') return go('login.html?role=admin');
    const code = get('code');
    const err = {};
    if (v.name.length < 3 || v.name.length > 60) err.name = 'Entre 3 et 60 caractères.';
    if (v.description.length < 10 || v.description.length > 255)
      err.description = 'Entre 10 et 255 caractères.';
    const data = {
      name: v.name,
      description: v.description,
      icon: ICONES.includes(v.icon) ? v.icon : 'gift',
      active: v.active === '0' ? 0 : 1
    };
    if (v.image && v.image.size) {
      data.image = await lirePhoto(v.image);
      if (!data.image) err.image = 'Choisissez une photo JPG, PNG ou WebP de 5 Mo au maximum.';
    } else if (!code) err.image = 'Ajoutez une photo.';
    if (Object.keys(err).length) return refuser(v, err);

    const done = changer(() => {
      if (!code) {
        data.code = 't' + hexAuHasard(5);
        db().categories.push(data);
        return true;
      }
      const type = cats()[code];
      if (!type) return false;
      // Object.assign copie les nouvelles valeurs dans le type existant.
      Object.assign(type, data);
      return true;
    });
    if (done) flash(code ? 'Le type de don est à jour.' : 'Le type de don est ajouté.');
    else flash('Ce type de don n’existe plus.', false);
    go('categories.html');
  }
});
