/* Contenu des fichiers Word et Excel : rapport d'un mois ou d'une année, liste des dons, liste des donateurs. */

/** Chiffres des dons faits entre deux dates (to exclu). */
function bilan(from, to) {
  const dons = donsEntre(from, to),
    by = (status) => dons.filter((d) => d.status === status);
  const ok = by('accepte'),
    waiting = by('en_attente'),
    amount = somme(ok.map((d) => d.amount));
  return {
    received: dons.length,
    accepted: ok.length,
    pending: waiting.length,
    refused: by('refuse').length,
    amount,
    average: ok.length ? Math.round(amount / ok.length) : 0,
    donors: db().users.filter((u) => estClient(u) && u.created_at >= from && u.created_at < to).length,
    // Par type de don : montant accepté, nombre de dons acceptés, montant en attente
    types: regrouper(
      ok,
      (d) => d.category,
      (d) => d.amount
    ),
    counts: regrouper(ok, (d) => d.category),
    waits: regrouper(
      waiting,
      (d) => d.category,
      (d) => d.amount
    )
  };
}

/**
 * Prépare le rapport. m = 0 : toute l'année. La période est comparée à la précédente. Le repère sert à trouver
 * ce qui manque : moyenne des trois mois précédents pour un mois, année précédente pour une année.
 */
function rapport(y, m) {
  const start = m || 1,
    step = m ? 1 : 12;
  const from = premierJour(y, start),
    to = premierJour(y, start, step),
    was = premierJour(y, start, -step);
  const name = (d) => (m ? `${MOIS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : 'Année ' + d.slice(0, 4));
  const now = bilan(from, to),
    before = bilan(was, from);
  const ref = m ? bilan(premierJour(y, start, -3), from).types : before.types;
  const types = Object.values(cats())
    .map((c) => {
      const v = now.types[c.code] || 0,
        old = before.types[c.code] || 0,
        usual = Math.round((ref[c.code] || 0) / (m ? 3 : 1));
      // Type masqué et sans aucun don : inutile dans le rapport
      if (!c.active && !v && !old && !usual) return null;
      return {
        name: c.name,
        now: v,
        was: old,
        count: now.counts[c.code] || 0,
        usual,
        missing: Math.max(0, usual - v),
        wait: now.waits[c.code] || 0
      };
    })
    .filter(Boolean);
  // Indicateurs : clé, nom, type, et sens (true : une hausse est une bonne nouvelle)
  const lines = [
    ['amount', 'Montant collecté', 'money', true],
    ['received', 'Dons reçus', 'int', true],
    ['accepted', 'Dons acceptés', 'int', true],
    ['average', 'Don moyen', 'money', true],
    ['donors', 'Nouveaux donateurs', 'int', true],
    ['pending', 'Dons en attente', 'int', false],
    ['refused', 'Dons refusés', 'int', false]
  ].map(([key, label, type, good]) => ({ label, was: before[key], now: now[key], type, good }));
  const dons = donsEntre(from, to),
    accepted = dons.filter((d) => d.status === 'accepte');
  const week = dateTexte(new Date(Date.now() - 7 * 86400000));
  return {
    month: m > 0,
    year: y,
    from,
    to,
    name: name(from),
    before: name(was),
    now,
    was: before,
    types,
    lines,
    file: 'rapport-' + (m ? from.slice(0, 7) : y),
    usual: m ? 'Moyenne des 3 mois précédents' : 'Année précédente',
    open: to > aujourdhui(),
    biggest: accepted.reduce((big, d) => (!big || d.amount > big.amount ? d : big), null),
    top: meilleurs(accepted),
    // Dons de la période qui attendent une réponse depuis plus de 7 jours
    late: dons.filter((d) => d.status === 'en_attente' && d.created_at < week).length,
    waiting: somme(types.map((x) => x.wait))
  };
}

/** Évolution en texte : « 12 % », ou « nouveau » s'il n'y avait rien avant. */
function evolution(now, was) {
  if (!was) return now ? 'nouveau' : '0 %';
  return n(Math.abs((now / was - 1) * 100)) + ' %';
}

/** « 1 don », « 2,450 dons » */
function nombre(v, one, many) {
  return `${n(v)} ${v > 1 ? many : one}`;
}

/** Rapport Word d'une période. */
function rapportWord(y, m, author) {
  const r = rapport(y, m),
    { now, was } = r,
    today = fdate(aujourdhui());
  const show = (v, type) => (type === 'money' ? dh(v) : n(v));
  const gap = (a, b, type) => (a > b ? '+' : a < b ? '−' : '') + show(Math.abs(a - b), type);
  const list = (text) => wP(text, 'ListBullet');
  const diff = (x) => x.now - x.was;
  const up = r.types.filter((x) => diff(x) > 0).sort((a, b) => diff(b) - diff(a));
  const down = r.types.filter((x) => diff(x) < 0).sort((a, b) => diff(a) - diff(b));
  // Le manque le plus important, par rapport au niveau habituel, passe en premier.
  const missing = r.types
    .filter((x) => x.missing > 0)
    .sort((a, b) => b.missing / b.usual - a.missing / a.usual);
  // Aucun don avant cette période : rien ne permet de calculer un manque.
  const known = somme(r.types.map((x) => x.usual)) > 0;
  const big = r.biggest,
    h = [];

  h.push(
    wLogo(1.6),
    wP(r.month ? 'Rapport mensuel des dons' : 'Rapport annuel des dons', 'Title'),
    wP(wRun(r.name, '123F5F', true, 14) + wRun(`   Établi le ${today} par ${author}`, '3F6480'), 'Subtitle')
  );

  // ----- 1. Résumé -----
  h.push(
    wP('1. L’essentiel', 'Heading1'),
    list(
      wRun(dh(now.amount), '168BD2', true) +
        wRun(
          ` collectés grâce à ${nombre(now.accepted, 'don accepté', 'dons acceptés')}. ${r.before} : ${dh(was.amount)}.`
        )
    )
  );
  if (up.length) h.push(list(`Plus forte hausse : ${up[0].name} (+${dh(diff(up[0]))}).`));
  if (down.length) h.push(list(`Plus forte baisse : ${down[0].name} (−${dh(-diff(down[0]))}).`));
  if (known)
    h.push(
      list(
        missing.length
          ? `Sous le niveau habituel : ${missing.map((x) => x.name).join(', ')}.`
          : 'Aucun type de don n’est sous son niveau habituel.'
      )
    );
  if (now.pending)
    h.push(
      list(`${nombre(now.pending, 'don attend', 'dons attendent')} une réponse, pour ${dh(r.waiting)}.`)
    );
  // Un don très élevé change toute la comparaison : le rapport le signale et donne le total sans lui.
  if (big && now.accepted > 1 && big.amount > now.amount / 2)
    h.push(
      list(
        wRun('Attention : ', 'A32D28', true) +
          wRun(
            `le don DON-${big.id} (${dh(big.amount)}) représente plus de la moitié du total. Sans lui, le montant collecté est de ${dh(now.amount - big.amount)}.`
          )
      )
    );
  if (r.open)
    h.push(
      wP(
        `${r.month ? 'Ce mois n’est pas terminé' : 'Cette année n’est pas terminée'} : les chiffres s’arrêtent au ${today}.`,
        'Note'
      )
    );

  // ----- 2. Indicateurs -----
  const widths = [4.4, 3.2, 3.2, 3.4, 2.8],
    right = [1, 2, 3, 4];
  h.push(
    wP('2. Les chiffres comparés', 'Heading1'),
    wTable(
      ['Indicateur', r.before, r.name, 'Écart', 'Évolution'],
      r.lines.map((x) => {
        const pct = evolution(x.now, x.was);
        const plain = diff(x) ? `${diff(x) > 0 ? '▲' : '▼'}\u00A0\u00A0${pct}` : pct;
        return [
          x.label,
          show(x.was, x.type),
          wRun(show(x.now, x.type), '123F5F', true),
          gap(x.now, x.was, x.type),
          x.good ? wTrend(pct, diff(x)) : plain
        ];
      }),
      widths,
      right
    )
  );

  // ----- 3. Hausses et baisses -----
  h.push(wP('3. Ce qui a augmenté et ce qui a diminué', 'Heading1'));
  for (const [title, types, none] of [
    ['Ce qui a augmenté', up, 'Aucun type de don n’a augmenté.'],
    ['Ce qui a diminué', down, 'Aucun type de don n’a diminué.']
  ]) {
    h.push(
      wP(title, 'Heading2'),
      types.length
        ? wTable(
            ['Type de don', r.before, r.name, 'Écart', 'Évolution'],
            types.map((x) => [
              x.name,
              dh(x.was),
              dh(x.now),
              gap(x.now, x.was, 'money'),
              wTrend(evolution(x.now, x.was), diff(x))
            ]),
            widths,
            right
          )
        : wP(none)
    );
  }

  // ----- 4. Répartition -----
  // Part du total ; un petit montant donne « < 1 % », jamais « 0 % ».
  const part = (v) => (!v ? '0 %' : v / now.amount < 0.01 ? '< 1 %' : n((v / now.amount) * 100) + ' %');
  const bar = (v) =>
    v ? wRun('█'.repeat(Math.max(1, Math.round((v / now.amount) * 16))), '168BD2', false, 9) : '';
  h.push(
    wP('4. Répartition par type de don', 'Heading1'),
    wTable(
      ['Type de don', 'Dons acceptés', 'Montant', 'Part', 'Graphique'],
      [
        ...[...r.types]
          .sort((a, b) => b.now - a.now)
          .map((x) => [x.name, n(x.count), dh(x.now), part(x.now), bar(x.now)]),
        ['Total', n(now.accepted), dh(now.amount), '', '']
      ],
      [4.4, 2.8, 3.4, 1.8, 4.6],
      [1, 2, 3],
      true
    )
  );
  // Rapport annuel : une ligne par mois
  if (!r.month) {
    const d = chartData(y);
    h.push(
      wP('Mois par mois', 'Heading2'),
      wTable(
        ['Mois', 'Dons reçus', `Collecté en ${y - 1}`, `Collecté en ${y}`, 'Nouveaux donateurs'],
        [
          ...MOIS.map((name, i) => [
            name,
            n(d.count[i]),
            dh(d.amountPrev[i]),
            dh(d.amount[i]),
            n(d.newDonors[i])
          ]),
          ['Total', n(somme(d.count)), dh(somme(d.amountPrev)), dh(somme(d.amount)), n(somme(d.newDonors))]
        ],
        [3.4, 2.8, 3.8, 3.8, 3.2],
        [1, 2, 3, 4],
        true
      )
    );
  }

  // ----- 5. Manques et besoins -----
  h.push(
    wP('5. Ce qui manque et ce dont nous avons besoin', 'Heading1'),
    wP('Ce qui manque par rapport au niveau habituel', 'Heading2')
  );
  if (missing.length)
    h.push(
      wTable(
        ['Type de don', r.usual, 'Reçu', 'Manque', 'En attente'],
        missing.map((x) => [x.name, dh(x.usual), dh(x.now), wRun(dh(x.missing), 'A32D28', true), dh(x.wait)]),
        [4.4, 3.8, 3, 3, 2.8],
        [1, 2, 3, 4]
      ),
      wP('« En attente » : montant qui peut réduire le manque si les dons sont acceptés.', 'Note')
    );
  else
    h.push(
      wP(
        known
          ? 'Aucun manque : chaque type de don atteint son niveau habituel.'
          : 'Pas de comparaison possible : le site ne contient aucun don accepté avant cette période.'
      )
    );
  const enough = r.types.filter((x) => x.now > 0 && !x.missing);
  if (known && enough.length)
    h.push(
      wP(
        wRun('Au niveau habituel ou au-dessus : ', '', true) +
          wRun(enough.map((x) => x.name).join(', ') + '.')
      )
    );
  h.push(
    wP('Besoins signalés par les villages', 'Heading2'),
    wP(
      'Le site connaît les dons reçus, mais pas les besoins réels des villages. L’équipe complète ce tableau.',
      'Note'
    ),
    wTable(
      ['Village', 'Besoin', 'Quantité ou montant', 'Date souhaitée'],
      ['Aït Ourir', 'Imzouren', 'Dar Bouazza', 'El Jadida', 'Agadir', 'Dakhla'].map((v) => [v, '', '', '']),
      [3.6, 6, 4, 3.4]
    )
  );

  // ----- 6. Donateurs -----
  h.push(
    wP('6. Donateurs les plus généreux', 'Heading1'),
    r.top.length
      ? wTable(
          ['Donateur', 'Dons acceptés', 'Montant'],
          r.top.map((x) => [x.name, n(x.c), dh(x.v)]),
          [9, 3.6, 4.4],
          [1, 2]
        )
      : wP('Aucun don accepté pendant cette période.')
  );

  // ----- 7. Actions -----
  h.push(wP('7. À faire', 'Heading1'));
  if (now.pending)
    h.push(
      list(
        `Répondre aux ${nombre(now.pending, 'don en attente', 'dons en attente')}${r.late ? `, dont ${n(r.late)} depuis plus de 7 jours` : ''}.`
      )
    );
  missing
    .slice(0, 3)
    .forEach((x) => h.push(list(`Chercher des donateurs pour « ${x.name} » : il manque ${dh(x.missing)}.`)));
  h.push(
    list(
      `Compléter les besoins des villages, puis fixer les priorités du prochain ${r.month ? 'mois' : 'exercice'}.`
    )
  );
  return word(r.file, h.join(''), 'SOS VILLAGES, rapport des dons : ' + r.name);
}

/** Ligne d'information sous le titre d'une feuille Excel. */
function excelInfo(text) {
  return `${text}  |  Fichier créé le ${fdate(aujourdhui())}`;
}

/** Feuille avec une liste de dons. */
function feuilleDons(title, dons) {
  const ok = dons.filter((d) => d.status === 'accepte');
  const users = new Map(db().users.map((u) => [u.id, u]));
  return {
    name: 'Dons',
    title,
    sub: excelInfo(
      `${nombre(dons.length, 'don', 'dons')}, dont ${dh(somme(ok.map((d) => d.amount)))} acceptés`
    ),
    widths: [14, 14, 30, 38, 24, 18, 15],
    filter: true,
    tables: [
      {
        head: ['Référence', 'Date', 'Donateur', 'Email', 'Type de don', 'Montant', 'Statut'],
        types: ['text', 'date', 'text', 'text', 'text', 'money', 'status'],
        rows: dons.map((d) => [
          'DON-' + d.id,
          d.created_at,
          users.get(d.user_id).name,
          users.get(d.user_id).email,
          cats()[d.category].name,
          d.amount,
          d.status
        ])
      }
    ]
  };
}

/** Bouton « Exporter en Excel » de la page Donations. */
function excelDons(dons) {
  return excel('donations-' + aujourdhui(), [feuilleDons('Registre des dons', dons)]);
}

/** Bouton « Exporter en Excel » de la page Donateurs. */
function excelDonateurs(list) {
  return excel('donateurs-' + aujourdhui(), [
    {
      name: 'Donateurs',
      title: 'Liste des donateurs',
      sub: excelInfo(nombre(list.length, 'donateur', 'donateurs')),
      widths: [32, 38, 20, 18, 16, 15, 20, 15],
      filter: true,
      tables: [
        {
          head: ['Nom', 'Email', 'Téléphone', 'Ville', 'Type', 'Inscription', 'Total donné', 'Statut'],
          types: ['text', 'text', 'text', 'text', 'text', 'date', 'money', 'status'],
          rows: list.map((u) => [u.name, u.email, u.phone, u.city, u.type, u.created_at, u.given, u.status])
        }
      ]
    }
  ]);
}

/** Rapport Excel d'une période : résumé avec graphique, mois de l'année, puis liste des dons. */
function rapportExcel(y, m) {
  const r = rapport(y, m);
  const pct = (a, b) => (b ? Math.round((a / b - 1) * 10000) / 10000 : a ? 'nouveau' : 0);
  const sheets = [
    {
      name: 'Résumé',
      title: 'Rapport des dons : ' + r.name,
      sub: excelInfo('Période comparée : ' + r.before),
      widths: [28, 20, 20, 20, 16, 24, 20, 20],
      chart: { title: 'Montant accepté par type de don (DH)', table: 1, cols: [1, 2] },
      tables: [
        // Pour les dons en attente et refusés, une hausse n'est pas une bonne nouvelle : l'écart reste sans couleur.
        {
          caption: 'Indicateurs',
          head: ['Indicateur', r.before, r.name, 'Écart', 'Évolution'],
          types: ['text', 'money', 'money', 'gapmoney', 'pct'],
          rows: r.lines.map((x) => [
            x.label,
            [x.was, x.type],
            [x.now, x.type],
            [x.now - x.was, x.good ? 'gap' + x.type : 'int'],
            x.good ? pct(x.now, x.was) : ''
          ])
        },
        {
          caption: 'Types de dons : hausses, baisses et manques',
          head: ['Type de don', r.before, r.name, 'Écart', 'Évolution', r.usual, 'Manque', 'En attente'],
          types: ['text', 'money', 'money', 'gapmoney', 'pct', 'money', 'money', 'money'],
          total: [1, 2, 3, 5, 6, 7],
          rows: r.types.map((x) => [
            x.name,
            x.was,
            x.now,
            x.now - x.was,
            pct(x.now, x.was),
            x.usual,
            x.missing,
            x.wait
          ])
        }
      ]
    }
  ];
  if (!m) {
    const d = chartData(y);
    sheets.push({
      name: 'Mois',
      title: `Mois par mois en ${y}`,
      sub: excelInfo('Montants des dons acceptés'),
      widths: [20, 16, 24, 24, 24, 22],
      chart: { title: 'Montant accepté par mois (DH)', table: 0, cols: [2, 3] },
      tables: [
        {
          head: [
            'Mois',
            'Dons reçus',
            `Collecté en ${y - 1}`,
            `Collecté en ${y}`,
            'Écart',
            'Nouveaux donateurs'
          ],
          types: ['text', 'int', 'money', 'money', 'gapmoney', 'int'],
          total: [1, 2, 3, 4, 5],
          rows: MOIS.map((name, i) => [
            name,
            d.count[i],
            d.amountPrev[i],
            d.amount[i],
            d.amount[i] - d.amountPrev[i],
            d.newDonors[i]
          ])
        }
      ]
    });
  }
  sheets.push(
    feuilleDons(
      'Liste des dons : ' + r.name,
      donsEntre(r.from, r.to).sort((a, b) => a.created_at.localeCompare(b.created_at))
    )
  );
  return excel(r.file, sheets);
}
