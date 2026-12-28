/*
 * Données de démonstration, créées à la première visite. Toutes les personnes sont fictives.
 * Le hasard part toujours du même nombre : chaque navigateur obtient les mêmes données.
 */

/** Suite de nombres au hasard entre 0 et 1, toujours la même pour un même départ. */
function hasard(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function donneesDeDepart() {
  const random = hasard(7);
  const between = (min, max) => min + Math.floor(random() * (max - min + 1));
  const pick = (list) => list[Math.floor(random() * list.length)];
  // Liste où chaque valeur est répétée selon sa fréquence
  const weighted = (object) => Object.entries(object).flatMap(([k, times]) => Array(times).fill(k));
  const day = (y, m) =>
    `${y}-${deux(m)}-${deux(between(1, y === 2026 && m === 12 ? 25 : 28))} ${deux(between(8, 20))}:${deux(between(0, 59))}:00`;

  /* 1. Types de dons */
  const categories = [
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
  ].map(([code, name, icon, description, image]) => ({ code, name, icon, description, image, active: 1 }));

  /* 2. Comptes : un administrateur, un donateur de test, puis les donateurs fictifs (sans mot de passe) */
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
  const first =
    'Salma Youssef Imane Karim Hajar Omar Leïla Mehdi Nadia Rachid Sofia Amine Zineb Hamza Meryem Driss Ghita Anas Kenza Tarik Samira Bilal Asmae Reda Houda Ilyas Safae Othmane Loubna Walid Hind Adil Chaimae Nabil Rim Soufiane Yasmine Khalid Dounia Jalil'.split(
      ' '
    );
  const last =
    'Bennani Alaoui Chraibi Tazi Lamrani Berrada Idrissi Skalli Ouazzani Mansouri Kettani Haddad Filali Sabri Naciri Lahlou Bouzidi Rami Jebli Fassi Amrani Benjelloun Cherkaoui Daoudi Hajji Kabbaj Lazrak Mekouar Nejjar Raji Sefrioui Tahiri Zniber Belhaj Guessous Hilali Jaidi Khattabi Madani Slaoui'.split(
      ' '
    );
  const orgs = [
    'Atlas',
    'Rif',
    'Argane',
    'Médina',
    'Océan',
    'Safran',
    'Zellige',
    'Oasis',
    'Souss',
    'Horizon'
  ];
  const cities = weighted({
    Casablanca: 28,
    Rabat: 18,
    Marrakech: 14,
    Tanger: 12,
    Agadir: 10,
    Fès: 8,
    Meknès: 10
  });
  const kinds = weighted({ Particulier: 78, Entreprise: 14, Association: 8 });

  // Dates d'inscription : nombre voulu par année, puis par mois en 2026
  const dates = [];
  Object.entries({ 2021: 380, 2022: 410, 2023: 430, 2024: 440, 2025: 448 }).forEach(([y, times]) => {
    for (let i = 0; i < times; i++) dates.push(day(Number(y), between(1, 12)));
  });
  [20, 23, 27, 21, 28, 35, 24, 19, 33, 36, 36, 40].forEach((times, m) => {
    for (let i = 0; i < times; i++) dates.push(day(2026, m + 1));
  });
  dates.sort();
  // Les 3 derniers inscrits attendent la validation.
  const active = dates.length - 3;
  dates.forEach((date, i) => {
    const type = pick(kinds);
    const name =
      type === 'Particulier'
        ? `${pick(first)} ${pick(last)}`
        : `${type === 'Entreprise' ? 'Société' : 'Association'} ${pick(orgs)} ${pick(last)}`;
    const email =
      name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z]+/g, '.') +
      (i + 1) +
      '@example.com';
    users.push({
      id: i + 2,
      role: 'client',
      name,
      email,
      password: null,
      phone: `06 00 ${deux(between(0, 99))} ${deux(between(0, 99))} ${deux(between(0, 99))}`,
      city: pick(cities),
      type,
      status: i < active ? 'actif' : 'en_attente',
      created_at: date
    });
  });

  /* 3. Dons : le montant accepté de chaque mois atteint exactement son total */
  const codes = weighted({ fin: 42, ali: 18, sco: 14, med: 11, vet: 9, mat: 6 });
  const rows = [];
  const month = (y, m, accepted, total, pending = 0, refused = 0) => {
    const shares = Array.from({ length: accepted }, () => between(40, 100) ** 2),
      all = somme(shares);
    let rest = total;
    shares.forEach((x, i) => {
      const amount = i === accepted - 1 ? rest : Math.max(20, Math.round((total * x) / all / 10) * 10);
      rest -= amount;
      rows.push([day(y, m), amount, 'accepte', pick(codes)]);
    });
    for (let i = 0; i < pending; i++) rows.push([day(y, m), between(5, 90) * 10, 'en_attente', pick(codes)]);
    for (let i = 0; i < refused; i++) rows.push([day(y, m), between(5, 90) * 10, 'refuse', pick(codes)]);
  };
  const prev = [25, 27, 30, 28, 31, 36, 30, 26, 34, 39, 42, 50];
  Object.entries({ 2021: 182000, 2022: 236000, 2023: 291000, 2024: 342000 }).forEach(([y, total]) => {
    const parts = prev.map((p) => Math.round((total * p) / 398));
    parts[11] = total - somme(parts.slice(0, 11));
    parts.forEach((sum, m) => month(Number(y), m + 1, Math.floor(sum / 260), sum));
  });
  prev.forEach((p, m) => month(2025, m + 1, Math.floor((p * 1000) / 243), p * 1000));
  const count = [118, 126, 139, 124, 148, 171, 136, 121, 157, 182, 196, 232],
    amount = [28, 31, 34, 30, 36, 42, 33, 29, 38, 44, 47, 58];
  count.forEach((c, m) => {
    const pending = { 9: 5, 10: 30, 11: 90 }[m] || 0,
      refused = m < 5 ? 4 : 3;
    month(2026, m + 1, c - pending - refused, amount[m] * 1000, pending, refused);
  });
  rows.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  // Chaque don appartient à un donateur déjà inscrit à cette date.
  let known = 0;
  const donations = rows.map(([date, sum, status, category], i) => {
    while (known < active && dates[known] <= date) known++;
    const done = status !== 'en_attente';
    return {
      id: i + 1,
      user_id: 2 + between(0, Math.max(0, known - 1)),
      category,
      amount: sum,
      method: category === 'fin' ? pick(['virement', 'virement', 'especes']) : 'remise',
      message: '',
      status,
      created_at: date,
      decided_at: done ? date : null,
      decided_by: done ? 1 : null
    };
  });

  /* 4. Donateur de test, avec trois dons acceptés et un don en attente */
  const testId = users.length + 1;
  users.push({
    id: testId,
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
  const recent = donations.filter((d) => d.created_at > '2026-09-02');
  [
    ...recent
      .filter((d) => d.status === 'accepte')
      .filter((_, i) => i % 200 === 20)
      .slice(0, 3),
    recent.filter((d) => d.status === 'en_attente').at(-6)
  ].forEach((d) => {
    d.user_id = testId;
  });

  /* 5. Notifications de l'administrateur : 3 dons et 3 comptes à valider */
  const notifications = [];
  const add = (kind, ref, title, body, date) =>
    notifications.push({
      id: notifications.length + 1,
      user_id: 1,
      kind,
      ref_id: ref,
      title,
      body,
      read_at: null,
      created_at: date
    });
  donations
    .filter((d) => d.status === 'en_attente')
    .slice(-3)
    .forEach((d) =>
      add(
        'don',
        d.id,
        'Nouveau don à valider',
        `${users.find((u) => u.id === d.user_id).name} propose un don de ${dh(d.amount)} (${categories.find((c) => c.code === d.category).name}).`,
        d.created_at
      )
    );
  users
    .filter((u) => u.status === 'en_attente')
    .forEach((u) =>
      add(
        'compte',
        u.id,
        'Nouveau compte à valider',
        `${u.name} (${u.city}) souhaite devenir donateur.`,
        u.created_at
      )
    );

  return {
    ids: { users: users.length, donations: donations.length, notifications: notifications.length },
    users,
    donations,
    categories,
    notifications
  };
}
