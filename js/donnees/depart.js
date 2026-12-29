//------Le dossier donnees contient deux fichiers. accueil.js contient des données statiques : les textes de la page d'accueil et du chatbot. depart.js contient des fonctions qui fabriquent des données fictives à la première visite, puis db() les enregistre dans localStorage. »

// La suite des nombres part toujours de 7 : chaque navigateur obtient les mêmes données de départ.
let graine = 7;

/** Nombre au hasard entre 0 et 1, comme Math.random(). (Formule connue : « mulberry32 ».) */
function hasard() {
  graine = (graine + 0x6d2b79f5) | 0;
  let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}

/** Nombre entier au hasard entre min et max. */
function entre(min, max) {
  return min + Math.floor(hasard() * (max - min + 1));
}

/** Un élément au hasard dans une liste. */
function auHasard(liste) {
  return liste[Math.floor(hasard() * liste.length)];
}

/** Répète chaque valeur : { a: 2, b: 1 } devient ['a', 'a', 'b']. Une valeur répétée est choisie plus souvent. */
function repeter(frequences) {
  const liste = [];
  for (const valeur in frequences) {
    for (let i = 0; i < frequences[valeur]; i++) {
      liste.push(valeur);
    }
  }
  return liste;
}

/** Date au hasard dans un mois : 2026-03-14 15:20:00. */
function dateAuHasard(annee, mois) {
  let dernierJour = 28;
  if (annee === 2026 && mois === 12) dernierJour = 25;
  const jour = deux(entre(1, dernierJour));
  const heure = deux(entre(8, 20));
  const minute = deux(entre(0, 59));
  return annee + '-' + deux(mois) + '-' + jour + ' ' + heure + ':' + minute + ':00';
}

/* ---------- 1. Types de dons ---------- */

function creerTypes() {
  // Code, nom, icône, description, photo
  const liste = [
    [
      'fin',
      'Dons financiers',
      'banknote',
      'Des contributions qui financent le quotidien des familles et les projets des villages.',
      'don-financier.jpg'
    ],
    [
      'ali',
      'Dons alimentaires',
      'apple',
      'Paniers, produits frais et denrées sèches pour des repas équilibrés.',
      'don-alimentaire.jpg'
    ],
    [
      'sco',
      'Fournitures scolaires',
      'graduation-cap',
      'Cartables, livres et matériel pour apprendre dans de bonnes conditions.',
      'don-scolaire.jpg'
    ],
    [
      'med',
      'Dons médicaux',
      'heart-pulse',
      'Trousses de soins et équipements pour le suivi de santé des enfants.',
      'don-medical.jpg'
    ],
    [
      'vet',
      'Vêtements',
      'shirt',
      'Vêtements, chaussures et manteaux en bon état, triés par âge.',
      'don-vetements.jpg'
    ],
    [
      'mat',
      'Dons matériels',
      'package-open',
      'Mobilier, literie, informatique et jeux pour équiper les maisons.',
      'don-materiel.jpg'
    ]
  ];
  const types = [];
  for (const ligne of liste) {
    types.push({
      code: ligne[0],
      name: ligne[1],
      icon: ligne[2],
      description: ligne[3],
      image: ligne[4],
      active: 1
    });
  }
  return types;
}

/* ---------- 2. Comptes : un administrateur, puis les donateurs fictifs ---------- */

const PRENOMS =
  'Salma Youssef Imane Karim Hajar Omar Leïla Mehdi Nadia Rachid Sofia Amine Zineb Hamza Meryem Driss Ghita Anas Kenza Tarik Samira Bilal Asmae Reda Houda Ilyas Safae Othmane Loubna Walid Hind Adil Chaimae Nabil Rim Soufiane Yasmine Khalid Dounia Jalil'.split(
    ' '
  );
const NOMS =
  'Bennani Alaoui Chraibi Tazi Lamrani Berrada Idrissi Skalli Ouazzani Mansouri Kettani Haddad Filali Sabri Naciri Lahlou Bouzidi Rami Jebli Fassi Amrani Benjelloun Cherkaoui Daoudi Hajji Kabbaj Lazrak Mekouar Nejjar Raji Sefrioui Tahiri Zniber Belhaj Guessous Hilali Jaidi Khattabi Madani Slaoui'.split(
    ' '
  );
const ORGANISATIONS = ['Atlas', 'Rif', 'Argane', 'Médina', 'Océan', 'Safran', 'Zellige', 'Oasis', 'Souss', 'Horizon'];

/** Dates d'inscription, de la plus ancienne à la plus récente. */
function datesInscription() {
  const dates = [];
  // Nombre d'inscrits par année
  const parAnnee = { 2021: 380, 2022: 410, 2023: 430, 2024: 440, 2025: 448 };
  for (const annee in parAnnee) {
    for (let i = 0; i < parAnnee[annee]; i++) {
      dates.push(dateAuHasard(Number(annee), entre(1, 12)));
    }
  }
  // Nombre d'inscrits par mois en 2026, de janvier à décembre
  const parMois2026 = [20, 23, 27, 21, 28, 35, 24, 19, 33, 36, 36, 40];
  for (let mois = 1; mois <= 12; mois++) {
    for (let i = 0; i < parMois2026[mois - 1]; i++) {
      dates.push(dateAuHasard(2026, mois));
    }
  }
  return dates.sort();
}

/** Nom d'une personne, d'une entreprise ou d'une association. */
function nomAuHasard(type) {
  if (type === 'Particulier') return auHasard(PRENOMS) + ' ' + auHasard(NOMS);
  if (type === 'Entreprise') return 'Société ' + auHasard(ORGANISATIONS) + ' ' + auHasard(NOMS);
  return 'Association ' + auHasard(ORGANISATIONS) + ' ' + auHasard(NOMS);
}

function creerComptes() {
  const users = [
    {
      id: 1,
      role: 'admin',
      name: 'Administrateur',
      email: 'admin@sosvillages.test',
      password: '5f1c9a7be2d04836:4d85ff8d21b2b1998e2d9b8f8b32bf33a3af79e53ab043f56208aec60757da79',
      phone: '',
      city: 'Casablanca',
      type: 'Particulier',
      status: 'actif',
      created_at: '2021-01-01 09:00:00'
    }
  ];
  const villes = repeter({
    Casablanca: 28,
    Rabat: 18,
    Marrakech: 14,
    Tanger: 12,
    Agadir: 10,
    Fès: 8,
    Meknès: 10
  });
  const types = repeter({ Particulier: 78, Entreprise: 14, Association: 8 });
  const dates = datesInscription();

  for (let i = 0; i < dates.length; i++) {
    const type = auHasard(types);
    const nom = nomAuHasard(type);
    // « Leïla Tazi » devient leila.tazi1@example.com
    const email = simple(nom).replaceAll(' ', '.') + (i + 1) + '@example.com';
    const telephone = '06 00 ' + deux(entre(0, 99)) + ' ' + deux(entre(0, 99)) + ' ' + deux(entre(0, 99));
    // Les 3 derniers inscrits attendent la validation.
    let statut = 'actif';
    if (i >= dates.length - 3) statut = 'en_attente';
    users.push({
      id: i + 2,
      role: 'client',
      name: nom,
      email: email,
      // Pas de mot de passe : personne ne peut se connecter avec un compte fictif.
      password: null,
      phone: telephone,
      city: auHasard(villes),
      type: type,
      status: statut,
      created_at: dates[i]
    });
  }
  return users;
}

/* ---------- 3. Dons ---------- */

const CODES_TYPES = repeter({ fin: 42, ali: 18, sco: 14, med: 11, vet: 9, mat: 6 });

/** Ajoute des dons en attente ou refusés, avec un montant entre 50 et 900 DH. */
function ajouterDonsSimples(dons, annee, mois, nombre, statut) {
  for (let i = 0; i < nombre; i++) {
    dons.push({
      date: dateAuHasard(annee, mois),
      montant: entre(5, 90) * 10,
      statut: statut,
      type: auHasard(CODES_TYPES)
    });
  }
}

/** Ajoute les dons acceptés d'un mois. Ensemble, ils font exactement le total voulu. */
function ajouterDonsAcceptes(dons, annee, mois, nombre, total) {
  // Une part au hasard pour chaque don
  const parts = [];
  for (let i = 0; i < nombre; i++) {
    parts.push(entre(40, 100) ** 2);
  }
  const sommeParts = somme(parts);

  let reste = total;
  for (let i = 0; i < nombre; i++) {
    // Montant proportionnel à la part, arrondi à 10 DH. Le dernier don prend ce qui reste.
    let montant = Math.max(20, Math.round((total * parts[i]) / sommeParts / 10) * 10);
    if (i === nombre - 1) montant = reste;
    reste -= montant;
    dons.push({
      date: dateAuHasard(annee, mois),
      montant: montant,
      statut: 'accepte',
      type: auHasard(CODES_TYPES)
    });
  }
}

/** Liste de tous les dons, de 2021 à 2026, triés par date. */
function preparerDons() {
  const dons = [];

  // De 2021 à 2024 : le total de l'année est partagé entre les 12 mois.
  const poids = [25, 27, 30, 28, 31, 36, 30, 26, 34, 39, 42, 50];
  const totaux = { 2021: 182000, 2022: 236000, 2023: 291000, 2024: 342000 };
  for (const annee in totaux) {
    let reste = totaux[annee];
    for (let mois = 1; mois <= 12; mois++) {
      let total = Math.round((totaux[annee] * poids[mois - 1]) / 398);
      if (mois === 12) total = reste;
      reste -= total;
      ajouterDonsAcceptes(dons, Number(annee), mois, Math.floor(total / 260), total);
    }
  }

  // 2025
  for (let mois = 1; mois <= 12; mois++) {
    const total = poids[mois - 1] * 1000;
    ajouterDonsAcceptes(dons, 2025, mois, Math.floor(total / 243), total);
  }

  // 2026 : nombre de dons, montant accepté, dons en attente et dons refusés de chaque mois
  const nombres = [118, 126, 139, 124, 148, 171, 136, 121, 157, 182, 196, 232];
  const montants = [28000, 31000, 34000, 30000, 36000, 42000, 33000, 29000, 38000, 44000, 47000, 58000];
  const enAttente = [0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 30, 90];
  const refuses = [4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3];
  for (let i = 0; i < 12; i++) {
    const acceptes = nombres[i] - enAttente[i] - refuses[i];
    ajouterDonsAcceptes(dons, 2026, i + 1, acceptes, montants[i]);
    ajouterDonsSimples(dons, 2026, i + 1, enAttente[i], 'en_attente');
    ajouterDonsSimples(dons, 2026, i + 1, refuses[i], 'refuse');
  }

  dons.sort((a, b) => {
    if (a.date < b.date) return -1;
    if (a.date > b.date) return 1;
    return 0;
  });
  return dons;
}

/** Donne chaque don à un donateur déjà inscrit à cette date. */
function creerDons(users) {
  const donations = [];
  const actifs = users.filter((u) => u.role === 'client' && u.status === 'actif');
  let inscrits = 0;
  for (const don of preparerDons()) {
    while (inscrits < actifs.length && actifs[inscrits].created_at <= don.date) {
      inscrits++;
    }
    const donateur = actifs[entre(0, Math.max(0, inscrits - 1))];

    let remise = 'remise';
    if (don.type === 'fin') remise = auHasard(['virement', 'virement', 'especes']);

    // Un don en attente n'a pas encore de date de décision.
    let dateDecision = null;
    let decidePar = null;
    if (don.statut !== 'en_attente') {
      dateDecision = don.date;
      decidePar = 1;
    }
    donations.push({
      id: donations.length + 1,
      user_id: donateur.id,
      category: don.type,
      amount: don.montant,
      method: remise,
      message: '',
      status: don.statut,
      created_at: don.date,
      decided_at: dateDecision,
      decided_by: decidePar
    });
  }
  return donations;
}

/* ---------- 4. Donateur de test ---------- */

/** Ajoute le compte de test et lui donne trois dons acceptés et un don en attente. */
function ajouterDonateurTest(users, donations) {
  const id = users.length + 1;
  users.push({
    id: id,
    role: 'client',
    name: 'Donateur Test',
    email: 'donateur@sosvillages.test',
    password: 'a83e6d10c7f24b95:4a269c2f266bc3a38cd3e6188e6a9f205ccbfc17c9410c978967fa7f1dd7faba',
    phone: '06 00 00 00 00',
    city: 'Casablanca',
    type: 'Particulier',
    status: 'actif',
    created_at: '2026-09-01 10:00:00'
  });
  const recents = donations.filter((d) => d.created_at > '2026-09-02');
  const acceptes = recents.filter((d) => d.status === 'accepte');
  const enAttente = recents.filter((d) => d.status === 'en_attente');
  acceptes[20].user_id = id;
  acceptes[220].user_id = id;
  acceptes[420].user_id = id;
  enAttente[enAttente.length - 6].user_id = id;
}

/* ---------- 5. Notifications de l'administrateur ---------- */

/** Les 3 derniers dons et les 3 comptes à valider. */
function creerNotifications(users, donations, categories) {
  const notifications = [];
  const donsEnAttente = donations.filter((d) => d.status === 'en_attente');
  for (const don of donsEnAttente.slice(-3)) {
    const donateur = users.find((u) => u.id === don.user_id);
    const type = categories.find((c) => c.code === don.category);
    notifications.push({
      id: notifications.length + 1,
      user_id: 1,
      kind: 'don',
      ref_id: don.id,
      title: 'Nouveau don à valider',
      body: donateur.name + ' propose un don de ' + dh(don.amount) + ' (' + type.name + ').',
      read_at: null,
      created_at: don.created_at
    });
  }
  const comptesEnAttente = users.filter((u) => u.status === 'en_attente');
  for (const u of comptesEnAttente) {
    notifications.push({
      id: notifications.length + 1,
      user_id: 1,
      kind: 'compte',
      ref_id: u.id,
      title: 'Nouveau compte à valider',
      body: u.name + ' (' + u.city + ') souhaite devenir donateur.',
      read_at: null,
      created_at: u.created_at
    });
  }
  return notifications;
}

/* ---------- 6. Villages ---------- */

/** Les six villages du Maroc. */
function creerVillages() {
  // Nom, lieu, année d'ouverture, nombre de maisons, description
  const liste = [
    ['Ait Ourir', 'Près de Marrakech', 1985, 14, 'Le premier village du Maroc, au pied du Haut Atlas.'],
    ['Imzouren', 'Dans les montagnes du Rif', 1989, 14, 'Certaines maisons attendent les jeunes internes.'],
    ['Dar Bouazza', 'Près de Casablanca', 2000, 12, 'Un village sur la côte, avec un Lieu de Vie.'],
    ['El Jadida', 'Au cœur des Doukkala', 2006, 14, 'Un village au cœur de la ville.'],
    ['Agadir', 'Dans le Souss', 2008, 14, 'Un village dans le quartier Riad Assalam.'],
    ['Dakhla', 'Entre désert et lagune', 2025, 8, 'Le premier village des provinces du Sud.']
  ];
  const villages = [];
  for (const ligne of liste) {
    villages.push({
      id: villages.length + 1,
      name: ligne[0],
      place: ligne[1],
      year: ligne[2],
      houses: ligne[3],
      status: 'ouvert',
      description: ligne[4]
    });
  }
  return villages;
}

/* ---------- 7. Comptes demandés dans l'énoncé ---------- */

/** Crée un compte. Le mot de passe est déjà haché. */
function compteEnonce(id, role, name, email, password) {
  return {
    id: id,
    role: role,
    name: name,
    email: email,
    password: password,
    phone: '',
    city: 'Casablanca',
    type: 'Particulier',
    status: 'actif',
    created_at: '2026-09-01 10:00:00'
  };
}

/** Ajoute les villages et les comptes admin@app.com et user@app.com. */
function ajouterNouveautes(data) {
  data.villages = creerVillages();
  data.ids.villages = data.villages.length;

  const idAdmin = data.ids.users + 1;
  const idUser = data.ids.users + 2;
  data.users.push(
    compteEnonce(idAdmin, 'admin', 'Admin', 'admin@app.com', 'c1d7e2a94b5f6038:c6686b9b43ca498698011945a13776d65895af160ec0c2a7dfe57717126a0fff'),
    compteEnonce(idUser, 'client', 'User', 'user@app.com', '7b3e9f1a2c4d5e60:30ca8dbc226ec616a790487750b5d3519bfdd859267fe907a27c28c5e19d588a')
  );
  data.ids.users = idUser;
}

/* ---------- Toutes les données ---------- */

/** Fabrique toutes les données de départ. Appelée par db(), dans outils/base.js. */
function donneesDeDepart() {
  graine = 7;
  const categories = creerTypes();
  const users = creerComptes();
  const donations = creerDons(users);
  ajouterDonateurTest(users, donations);
  const notifications = creerNotifications(users, donations, categories);
  const data = {
    // Dernier identifiant utilisé dans chaque liste
    ids: { users: users.length, donations: donations.length, notifications: notifications.length },
    users: users,
    donations: donations,
    categories: categories,
    notifications: notifications
  };
  ajouterNouveautes(data);
  return data;
}
