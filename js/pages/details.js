/*
 * Page de détails, la même pour les cinq listes : details.html?type=don&id=12
 * Une fiche contient : titre, menu, liste (page de retour), modifier (adresse), question et lignes [libellé, valeur].
 */

/** Texte affiché quand une information est vide. */
function ouVide(texte) {
  if (texte === null || texte === '') return 'Non renseigné';
  return texte;
}

function ficheDonateur(id) {
  const u = trouver('users', id);
  if (!u || u.role !== 'client') return null;
  const dons = db().donations.filter((d) => d.user_id === u.id);
  const acceptes = dons.filter((d) => d.status === 'accepte');
  return {
    titre: u.name,
    menu: 'donors',
    modifier: 'donor.html?id=' + u.id,
    question: `Supprimer ${u.name} et tous ses dons (${dh(somme(acceptes.map(montant)))} acceptés) ? Cette action est définitive.`,
    lignes: [
      ['Nom complet', u.name],
      ['Email', u.email],
      ['Téléphone', ouVide(u.phone)],
      ['Ville', ouVide(u.city)],
      ['Type', u.type],
      ['Statut', STATUTS[u.status][2]],
      ['Inscription', fdate(u.created_at)],
      ['Nombre de dons', n(dons.length)],
      ['Total donné', dh(somme(acceptes.map(montant)))]
    ]
  };
}

function ficheDon(id) {
  const d = trouver('donations', id);
  if (!d) return null;
  const donateur = trouver('users', d.user_id);
  let decision = 'En attente';
  if (d.decided_at) decision = fdate(d.decided_at);
  return {
    titre: 'Don DON-' + d.id,
    menu: 'donations',
    modifier: 'donation.html?id=' + d.id,
    question: `Supprimer définitivement le don DON-${d.id} de ${dh(d.amount)} ?`,
    lignes: [
      ['Référence', 'DON-' + d.id],
      ['Donateur', donateur.name],
      ['Email', donateur.email],
      ['Type de don', cats()[d.category].name],
      ['Montant', dh(d.amount)],
      ['Remise', REMISES[d.method]],
      ['Statut', STATUTS[d.status][2]],
      ['Date du don', fdate(d.created_at)],
      ['Date de la réponse', decision],
      ['Message', ouVide(d.message)]
    ]
  };
}

function ficheType(code) {
  const c = cats()[code];
  if (!c) return null;
  const dons = db().donations.filter((d) => d.category === code && d.status === 'accepte');
  let visible = 'Masqué';
  if (c.active) visible = 'Visible';
  return {
    titre: c.name,
    menu: 'categories',
    modifier: 'category.html?code=' + c.code,
    question: `Supprimer le type « ${c.name} » ?`,
    lignes: [
      ['Nom', c.name],
      ['Description', c.description],
      ['Visibilité', visible],
      ['Dons acceptés', n(dons.length)],
      ['Montant', dh(somme(dons.map(montant)))]
    ]
  };
}

function ficheAdmin(id, moi) {
  const u = trouver('users', id);
  if (!u || u.role !== 'admin') return null;
  const fiche = {
    titre: u.name,
    menu: 'users',
    modifier: 'admin.html?id=' + u.id,
    question: `Supprimer l’accès de ${u.name} ?`,
    lignes: [
      ['Nom complet', u.name],
      ['Email', u.email],
      ['Téléphone', ouVide(u.phone)],
      ['Ville', ouVide(u.city)],
      ['Inscription', fdate(u.created_at)]
    ]
  };
  // On ne peut pas supprimer son propre compte.
  if (u.id === moi.id) fiche.question = '';
  return fiche;
}

function ficheVillage(id) {
  const x = trouver('villages', id);
  if (!x) return null;
  return {
    titre: x.name,
    menu: 'villages',
    modifier: 'village.html?id=' + x.id,
    question: `Supprimer le village ${x.name} ? Cette action est définitive.`,
    lignes: [
      ['Nom', x.name],
      ['Lieu', x.place],
      ['Ouverture', String(x.year)],
      ['Maisons', String(x.houses)],
      ['Statut', STATUTS[x.status][2]],
      ['Description', x.description]
    ]
  };
}

/** Choisit la bonne fiche selon ?type=… Renvoie null si l'élément n'existe pas. */
function lireFiche(u) {
  const type = get('type');
  const id = get('id');
  if (type === 'compte') return ficheDonateur(id);
  if (type === 'don') return ficheDon(id);
  if (type === 'type') return ficheType(id);
  if (type === 'admin') return ficheAdmin(id, u);
  if (type === 'village') return ficheVillage(id);
  return null;
}

/** Texte traduit pour le PDF. En arabe, html2pdf efface les espaces : on met des espaces insécables. */
function textePdf(texte) {
  const traduit = t(texte);
  // Un texte long garde ses espaces normaux, pour pouvoir passer à la ligne.
  if (lang() === 'ar' && traduit.length < 40 && !/\d/.test(traduit)) return traduit.replaceAll(' ', '\u00A0');
  return traduit;
}

/** Crée le PDF d'une fiche avec la bibliothèque html2pdf : elle transforme du HTML en PDF. */
async function telechargerPdf(fiche) {
  if (!window.html2pdf) {
    flash('Export PDF indisponible : connexion Internet requise.', false);
    return go(location.href);
  }
  let lignes = '';
  for (const ligne of fiche.lignes) {
    lignes += `<tr>
      <td style="padding:10px;border-bottom:1px solid #D9EEFC;color:#3F6480;width:35%">${e(textePdf(ligne[0]))}</td>
      <td style="padding:10px;border-bottom:1px solid #D9EEFC;font-weight:bold">${e(textePdf(ligne[1]))}</td>
    </tr>`;
  }
  const html = `<div style="padding:10px;color:#123F5F;background:#FFFFFF;font-size:15px">
    <img src="data:image/png;base64,${LOGO_PNG}" alt="" style="width:180px;height:52px">
    <h1 style="margin:24px 0 16px;font-size:26px;font-weight:bold">${e(textePdf(fiche.titre))}</h1>
    <table style="width:100%;border-collapse:collapse">${lignes}</table>
    <p style="margin-top:24px;font-size:12px;color:#3F6480">${e(textePdf(fdate(aujourdhui())))}</p>
  </div>`;
  const reglages = {
    margin: 12,
    filename: 'fiche-' + get('type') + '-' + get('id') + '.pdf',
    html2canvas: { scale: 2 }
  };
  await html2pdf().set(reglages).from(html).save();
}

page('details', {
  role: 'admin',

  show(u) {
    const fiche = lireFiche(u);
    if (!fiche) {
      flash('Cet élément n’existe plus.', false);
      return go('dashboard.html');
    }
    let lignes = '';
    for (const ligne of fiche.lignes) {
      lignes += `<div class="py-4 grid sm:grid-cols-[220px_1fr] gap-1"><dt class="text-muted">${e(ligne[0])}</dt><dd class="font-bold break-words">${e(ligne[1])}</dd></div>`;
    }
    let supprimerBouton = '';
    if (fiche.question) {
      const contenuBouton = ic('trash-2') + 'Supprimer';
      supprimerBouton = act(get('type'), get('id'), 'supprimer', 'btn btn--danger', contenuBouton, 'Supprimer', fiche.question);
    }
    const retour = fiche.menu + '.html';
    return app(
      fiche.menu,
      'Détails',
      u,
      formHead(e(fiche.titre), 'Toutes les informations de cette fiche.', retour, 'Retour') +
        `<section data-aos="fade-up" class="card p-5 sm:p-8">
          <dl class="divide-y divide-line">${lignes}</dl>
          <div class="mt-7 flex flex-wrap gap-3">
            ${btnExport('Exporter en PDF', 'pdf', 'btn--primary', 'file-down')}
            ${btnLink('Modifier', fiche.modifier, 'btn--line', 'pencil')}
            ${supprimerBouton}
          </div>
        </section>`
    );
  },

  files: {
    pdf() {
      return telechargerPdf(lireFiche(user()));
    }
  }
});
