/* Contenu fixe de la page d'accueil : textes, villages, vidéos et contacts. */

// Menu : ancre de la section => texte
const MENU = {
  '#initiative': 'En vidéo',
  '#missions': 'Nos missions',
  '#villages': 'Nos villages',
  '#dons': 'Donner',
  '#transparence': 'Transparence',
  '#questions': 'Questions'
};

// Maisons du haut de page, de gauche à droite : photo, taille (classe CSS), cadrage
const MAISONS = [
  ['mission-education.jpg', 'home--s', '50% 40%'],
  ['sos-ait-ourir-portail.jpg', 'home--m', '40% 50%'],
  ['hero.jpg', 'home--l', '50% 40%'],
  ['enfants.jpg', 'home--m', '50% 45%'],
  ['benevoles.jpg', 'home--s', '50% 35%']
];

// Missions : icône, titre, texte, photo
const MISSIONS = [
  [
    'shield-check',
    'Protection de l’enfance',
    'Un lieu sûr, des adultes de confiance et un suivi attentif, jour après jour.',
    'mission-protection.jpg'
  ],
  [
    'users-round',
    'Accompagnement familial',
    'Des familles soutenues avant que les liens ne se rompent.',
    'mission-famille.jpg'
  ],
  [
    'graduation-cap',
    'Éducation',
    'De la maternelle au diplôme, chacun avance à son rythme.',
    'mission-education.jpg'
  ],
  [
    'heart-pulse',
    'Santé et bien-être',
    'Soins, écoute et prévention pour grandir en bonne santé.',
    'mission-sante.jpg'
  ],
  [
    'sprout',
    'Autonomie',
    'Un premier logement, un premier métier : les jeunes prennent leur envol.',
    'mission-autonomie.jpg'
  ]
];

// Villages, dans l'ordre d'ouverture (source : sos-maroc.org/nos-villages-denfants, relevé le 27/12/2026).
// legende : petit texte affiché sur la photo (vide = rien) ; cadrage : partie de la photo à garder visible.
const VILLAGES = [
  {
    annee: 1985,
    nom: 'Ait Ourir',
    lieu: 'Au pied du Haut Atlas, près de Marrakech',
    maisons: 14,
    photo: 'sos-ait-ourir.jpg',
    alt: 'Entrée du Village d’Enfants SOS d’Ait Ourir, avec son panneau en mosaïque',
    legende: '',
    cadrage: '30% 50%',
    texte:
      'C’est ici que tout commence au Maroc. Derrière ses murs de pierre rouge, le village réunit des maisons familiales, des ateliers éducatifs et une maison de service.'
  },
  {
    annee: 1989,
    nom: 'Imzouren',
    lieu: 'Dans les montagnes du Rif',
    maisons: 14,
    photo: 'sos-imzouren.jpg',
    alt: 'Maison et aire de jeux du Village d’Enfants SOS d’Imzouren',
    legende: '',
    cadrage: '70% 50%',
    texte:
      'Certaines maisons attendent les jeunes internes, qui rentrent au village le week-end et pendant les vacances.'
  },
  {
    annee: 2000,
    nom: 'Dar Bouazza',
    lieu: 'Sur la côte, près de Casablanca',
    maisons: 12,
    photo: 'sos-dar-bouazza.jpg',
    alt: 'Des enfants à l’entrée du Village d’Enfants SOS de Dar Bouazza',
    legende: '',
    cadrage: '45% 50%',
    texte: 'À côté du village, le Lieu de Vie accompagne depuis 2002 des jeunes à besoins spécifiques.'
  },
  {
    annee: 2006,
    nom: 'El Jadida',
    lieu: 'Au cœur des Doukkala',
    maisons: 14,
    photo: 'sos-el-jadida-village.jpg',
    alt: 'Allée entre les maisons du Village d’Enfants SOS d’El Jadida',
    legende: '',
    cadrage: 'center',
    texte: 'Le village se trouve au cœur de la ville, avec ses ateliers éducatifs et deux maisons intégrées.'
  },
  {
    annee: 2008,
    nom: 'Agadir',
    lieu: 'Face à l’océan, dans le Souss',
    maisons: 14,
    photo: 'sos-agadir.jpg',
    alt: 'Portail bleu du Village d’Enfants SOS d’Agadir',
    legende: '',
    cadrage: '30% 50%',
    texte:
      'Au centre-ville, dans le quartier Riad Assalam, le village réunit maisons familiales et ateliers éducatifs.'
  },
  {
    annee: 2025,
    nom: 'Dakhla',
    lieu: 'Entre désert et lagune',
    maisons: 8,
    photo: 'sos-dakhla.jpg',
    alt: 'Image de synthèse du Village d’Enfants SOS de Dakhla',
    legende: 'Image du projet (3D)',
    cadrage: 'center',
    texte:
      'Le premier village des provinces du Sud accueille plus de 60 enfants, avec des salles de musique, de danse et d’informatique.'
  }
];

// Vidéos de la visite des étudiants : fichier, titre, durée, format (largeur / hauteur)
const VIDEOS = [
  ['1-arrivee', 'L’arrivée', '0:10', 0.566],
  ['2-spectacle', 'Le spectacle', '0:03', 1.79],
  ['3-mascottes', 'Les mascottes', '0:07', 1.77],
  ['4-jeux', 'Les jeux', '0:11', 0.566],
  ['5-au-revoir', 'La sortie', '1:00', 0.566],
  ['6-generique', 'L’équipe', '0:28', 1.77]
];

// Coordonnées publiées par l'association sur sos-maroc.org/contacts (relevées le 27/12/2026).
// Une valeur laissée vide affiche « [À compléter] ».
const A_COMPLETER = '[À compléter]';
const RESEAUX = [
  ['facebook', 'Facebook', 'https://www.facebook.com/SOS.villages.enfants.Maroc'],
  ['instagram', 'Instagram', 'https://www.instagram.com/sosvillagesdenfantsmaroc/'],
  ['youtube', 'YouTube', 'https://www.youtube.com/channel/UCKXXv5zsmIRrQ6fkgHRDYdA'],
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/company/sosvillagesdenfantsmaroc/']
];
const CONTACT = {
  adresse: '21, rue de la Loire, quartier Les Crêtes, Polo, Casablanca',
  telephone: '+212 5 22 80 10 81',
  email: 'info@sos-maroc.org'
};
const PAGES_LEGALES = {
  'Mentions légales': '',
  Confidentialité: '',
  'Conditions des dons': '',
  'Crédits photos': 'credits.html'
};

/* ====================================================================== */

/* Connaissances du chatbot. Source : sos-maroc.org, relevé le 27/12/2026.
   mots     : mots qui déclenchent la réponse, séparés par | (un ! devant un mot précis le rend plus fort)
   question : texte du bouton, dans l'ordre français, darija, arabe, anglais
   reponse  : réponse, dans le même ordre
   lien     : bouton facultatif (texte, adresse)
   suite    : sujets proposés ensuite
   {donateurs}, {dons}, {montant}, {annee} et {types} sont remplacés par les chiffres du site. */
const SUJETS = {
  bonjour: {
    mots: "bonjour|bonsoir|salut|salam|slm|hello|coucou|labas|marhba|سلام|مرحبا|اهلا|صباح|مساء|لاباس|hello|hi|good morning|good evening",
    question: [
      "Bonjour",
      "Salam",
      "السلام عليكم",
      "Hello"
    ],
    reponse: [
      "Bonjour ! Je réponds à vos questions sur SOS Villages d’Enfants Maroc et sur ce site. Que voulez-vous savoir ?",
      "Salam ! Ana hna bach njawbek 3la SOS Villages d’Enfants Maroc w 3la had lsite. Chno bghiti t3ref ?",
      "السلام عليكم! أجيب عن أسئلتكم حول قرى الأطفال SOS المغرب وحول هذا الموقع. ماذا تريدون أن تعرفوا؟",
      "Hello! I answer your questions about SOS Children’s Villages Morocco and about this site. What would you like to know?"
    ],
    suite: [
      "association",
      "villages",
      "don"
    ]
  },
  merci: {
    mots: "merci|chokran|shukran|thanks|parfait|super|bravo|شكرا|بارك|thanks|thank you|great",
    question: [
      "Merci",
      "Chokran",
      "شكرا",
      "Thank you"
    ],
    reponse: [
      "Avec plaisir. Une autre question ?",
      "Bla jmil. 3endek chi so2al akhor ?",
      "على الرحب والسعة. هل لديكم سؤال آخر؟",
      "You are welcome. Any other question?"
    ],
    suite: [
      "don",
      "visite",
      "parrainage"
    ]
  },
  aurevoir: {
    mots: "!au revoir|bye|bslama|bsslama|a bientot|بسلامة|وداعا|سلامة|السلامة|goodbye|see you",
    question: [
      "Au revoir",
      "Bslama",
      "مع السلامة",
      "Goodbye"
    ],
    reponse: [
      "Au revoir et merci de votre visite.",
      "Bslama, w chokran 3la zyara dyalk.",
      "مع السلامة وشكرا على زيارتكم.",
      "Goodbye, and thank you for your visit."
    ],
    suite: []
  },
  robot: {
    mots: "!qui es tu|!tu es qui|!chkoun nta|!chkon nti|robot|chatbot|que sais tu|peux tu faire|chno t9der|من انت|روبوت|qui est tu|chno katdir|تفعل|t9der tjawbni|!who are you|!what can you do|!are you robot|bot",
    question: [
      "Que sais-tu faire ?",
      "Chno t9der tjawbni 3lih ?",
      "ماذا يمكنك أن تفعل؟",
      "What can you do?"
    ],
    reponse: [
      "Je suis l’assistant automatique de ce site. Je connais l’association, ses six villages, la vie des enfants, les dons, le parrainage, les visites et le fonctionnement de ce site. Mes réponses viennent du site officiel sos-maroc.org.",
      "Ana assistant automatique dyal had lsite. Kan3ref l’association, 6 villages dyalha, 7yat drari, tabaro3at, lparrainage, zyarat w kifach khddam had lsite. Ljawb dyali jay mn site rasmi sos-maroc.org.",
      "أنا المساعد الآلي لهذا الموقع. أعرف الجمعية وقراها الست وحياة الأطفال والتبرعات والكفالة والزيارات وطريقة عمل الموقع. مصدر أجوبتي هو الموقع الرسمي sos-maroc.org.",
      "I am the automatic assistant of this site. I know the association, its six villages, the children’s lives, donations, sponsorship, visits and how this site works. My answers come from the official site sos-maroc.org."
    ],
    suite: [
      "association",
      "villages",
      "don"
    ]
  },
  association: {
    mots: "association|presentation|sos village|sos villages|c est quoi sos|qu est ce que sos|chno hiya|chno howa sos|mission|objectif|jam3iya|hadaf|what is sos|جمعية|هدف|مهمة|تعريف|ما هي قرى|ljam3iya|what is sos|what organization|what organisation|what is association|about association|charity|purpose|goal",
    question: [
      "Qu’est-ce que SOS Villages ?",
      "Chno hiya SOS Villages ?",
      "ما هي قرى الأطفال SOS؟",
      "What is SOS Children’s Villages?"
    ],
    reponse: [
      "SOS Villages d’Enfants Maroc est une association à but non lucratif créée en 1985. Elle prend en charge, sur le long terme, des enfants orphelins ou sans soutien familial. Les enfants grandissent dans une maison familiale, avec une mère SOS. L’association aide aussi des familles fragiles à garder leurs enfants auprès d’elles.",
      "SOS Villages d’Enfants Maroc jam3iya bla rib7, t2essat f 1985. Katkellef b drari li ytama wla ma 3endhomch da3m dyal l3a2ila, 3la lmada twila. Drari kaykebro f dar b7al l3a2ila, m3a mère SOS. Ljam3iya kat3awen 7ta l3a2ilat li f da2i9a bach yb9aw m3a wladhom.",
      "قرى الأطفال SOS المغرب جمعية غير ربحية تأسست سنة 1985. تتكفل على المدى الطويل بالأطفال اليتامى أو المحرومين من السند العائلي. يكبر الأطفال في بيت عائلي مع أم SOS. كما تساعد الجمعية الأسر الهشة على الاحتفاظ بأطفالها.",
      "SOS Children’s Villages Morocco is a non-profit association created in 1985. It provides long-term care for children who are orphaned or have no family support. The children grow up in a family home, with an SOS mother. The association also helps vulnerable families keep their children with them."
    ],
    lien: [
      "Présentation officielle",
      "https://www.sos-maroc.org/sos-villages-denfants-maroc/"
    ],
    suite: [
      "villages",
      "histoire",
      "enfants"
    ]
  },
  histoire: {
    mots: "histoire maroc|histoire|depuis quand|creation|creee|date creation|premier village|1985|tarikh|imta bdat|imta t2essat|fo9ach|تاريخ|تاسست|متى|اول قرية|quand creee|quand ouvert association|بدات|history|when founded|when created|when start|first village|since when",
    question: [
      "Quelle est son histoire au Maroc ?",
      "Imta bdat f lmaghrib ?",
      "متى بدأت في المغرب؟",
      "What is its history in Morocco?"
    ],
    reponse: [
      "L’association marocaine est née en 1985, avec le premier village à Aït Ourir. Ont suivi Imzouren (1989), Dar Bouazza (2000), El Jadida (2006), Agadir (2008) et Dakhla (2025).",
      "Ljam3iya bdat f lmaghrib f 1985, m3a lvillage lowel f Aït Ourir. Mn b3d jaw Imzouren (1989), Dar Bouazza (2000), El Jadida (2006), Agadir (2008) w Dakhla (2025).",
      "بدأت الجمعية في المغرب سنة 1985 مع أول قرية في آيت أورير. ثم إمزورن (1989) ودار بوعزة (2000) والجديدة (2006) وأكادير (2008) والداخلة (2025).",
      "The Moroccan association was created in 1985, with the first village in Aït Ourir. Then came Imzouren (1989), Dar Bouazza (2000), El Jadida (2006), Agadir (2008) and Dakhla (2025)."
    ],
    suite: [
      "origine",
      "villages",
      "utilite"
    ]
  },
  origine: {
    mots: "origine|fondateur|!gmeiner|!autriche|!innsbruck|international|combien pays|quels pays|internationale|1949|federation|chkoun bda|l3alam|مؤسس|النمسا|دولية|!fonde|qui fonde|qui cree|d ou vient|mnin jat|lfikra|dans monde|الفكرة|!founder|who founded|who created|where come from|how many countries|worldwide|austria",
    question: [
      "D’où vient SOS Villages d’Enfants ?",
      "Mnin jat lfikra ?",
      "من أين جاءت الفكرة؟",
      "Where does the idea come from?"
    ],
    reponse: [
      "L’idée est née en 1949 à Innsbruck, en Autriche, après la Seconde Guerre mondiale. Hermann Gmeiner et ses compagnons voulaient offrir une famille aux enfants, au lieu de grands orphelinats. Aujourd’hui, la fédération est présente dans plus de 130 pays et territoires.",
      "Lfikra bdat f 1949 f Innsbruck, f Autriche, mn b3d l7arb l3alamiya tanya. Hermann Gmeiner w s7abo bghaw y3tiw l drari 3a2ila blast lkhayriyat lkbar. Lyoum lfédération kayna f ktar mn 130 dawla w mante9a.",
      "ولدت الفكرة سنة 1949 في إنسبروك بالنمسا بعد الحرب العالمية الثانية. أراد هيرمان غماينر ورفاقه منح الأطفال أسرة بدل دور الأيتام الكبيرة. اليوم توجد المنظمة في أكثر من 130 دولة وإقليما.",
      "The idea was born in 1949 in Innsbruck, Austria, after the Second World War. Hermann Gmeiner and his companions wanted to give children a family instead of large orphanages. Today the federation is present in more than 130 countries and territories."
    ],
    lien: [
      "Notre héritage",
      "https://www.sos-maroc.org/notre-heritage/"
    ],
    suite: [
      "histoire",
      "valeurs",
      "villages"
    ]
  },
  utilite: {
    mots: "utilite publique|!princesse|!hasnaa|reconnue|marocaine ou internationale|serieuse|confiance association|officielle|lamira|الاميرة|منفعة عامة|حسناء|!arnaque|serieux|fiable|legale|mo3taraf|معترف|m3tarf|ti9a|trust|trustworthy|reliable|legit|!scam|official association|recognised|recognized|princess",
    question: [
      "Est-elle reconnue officiellement ?",
      "Wach ljam3iya mo3taraf biha ?",
      "هل الجمعية معترف بها؟",
      "Is it officially recognised?"
    ],
    reponse: [
      "Oui. C’est une association marocaine reconnue d’utilité publique, placée sous la présidence d’honneur de Son Altesse Royale la Princesse Lalla Hasnaa. Elle est affiliée à la fédération SOS Villages d’Enfants International.",
      "Iyeh. Jam3iya maghribiya mo3taraf biha « d’utilité publique », ta7t ri2asa charafiya dyal Somow Lmalaki Lamira Lalla Hasnaa. W hiya 3odwa f SOS Villages d’Enfants International.",
      "نعم. هي جمعية مغربية معترف لها بصفة المنفعة العامة، تحت الرئاسة الشرفية لصاحبة السمو الملكي الأميرة للا حسناء، وعضو في الفيدرالية الدولية لقرى الأطفال SOS.",
      "Yes. It is a Moroccan association recognised as being of public utility, under the honorary presidency of Her Royal Highness Princess Lalla Hasnaa. It is a member of the SOS Children’s Villages International federation."
    ],
    suite: [
      "argent",
      "direction",
      "association"
    ]
  },
  direction: {
    mots: "!president|!directrice|directeur|dirige|conseil administration|responsable association|equipe association|ra2is|chkoun msayer|رئيس|مدير|المديرة|!dirige|kaysayer|msayer|يدير|chkoun ra2is|!who runs|!who leads|manager|chairman|board|director",
    question: [
      "Qui dirige l’association ?",
      "Chkoun kaysayer ljam3iya ?",
      "من يدير الجمعية؟",
      "Who runs the association?"
    ],
    reponse: [
      "D’après le site officiel (décembre 2026), le président du conseil d’administration est Amine Lahcen Demnati et la directrice nationale est Samya El Mousti. La liste complète est sur la page « L’équipe ».",
      "F site rasmi (décembre 2026), ra2is dyal conseil d’administration howa Amine Lahcen Demnati, w directrice nationale hiya Samya El Mousti. La liste kamla kayna f page « L’équipe ».",
      "حسب الموقع الرسمي (دجنبر 2026)، رئيس مجلس الإدارة هو Amine Lahcen Demnati والمديرة الوطنية هي Samya El Mousti. اللائحة الكاملة في صفحة الفريق.",
      "According to the official site (December 2026), the chairman of the board is Amine Lahcen Demnati and the national director is Samya El Mousti. The full list is on the “L’équipe” page."
    ],
    lien: [
      "Voir l’équipe",
      "https://www.sos-maroc.org/equipe/"
    ],
    suite: [
      "contact",
      "utilite",
      "ambassadeurs"
    ]
  },
  valeurs: {
    mots: "valeur|valeurs|principe|religion|politique|confessionnel|courage|discrimination|9iyam|din|قيم|دين|سياسة|!religion|l9iyam|قيمها|values|religious|politics|political",
    question: [
      "Quelles sont ses valeurs ?",
      "Chno homa l9iyam dyalha ?",
      "ما هي قيمها؟",
      "What are its values?"
    ],
    reponse: [
      "Quatre valeurs guident l’association : le courage, l’engagement, la confiance et la responsabilité. Elle est non gouvernementale, apolitique et non confessionnelle. Elle aide chaque enfant, quels que soient son origine, son sexe, sa religion ou son handicap.",
      "Kaynin 4 dyal l9iyam : chaja3a, iltizam, ti9a w mas2ouliya. Ljam3iya machi 7okomiya, bla siyasa w bla tamyiz f din. Kat3awen kol tfl, kifma kan lasl dyalo, ljins, din wla i3a9a dyalo.",
      "أربع قيم: الشجاعة والالتزام والثقة والمسؤولية. الجمعية غير حكومية ومستقلة عن السياسة والدين، وتساعد كل طفل مهما كان أصله أو جنسه أو دينه أو إعاقته.",
      "Four values guide the association: courage, commitment, trust and accountability. It is non-governmental, non-political and non-denominational. It helps every child, whatever their origin, gender, religion or disability."
    ],
    lien: [
      "Nos valeurs",
      "https://www.sos-maroc.org/nos-valeurs/"
    ],
    suite: [
      "association",
      "enfants",
      "argent"
    ]
  },
  chiffres: {
    mots: "chiffre|chiffres|resultat|resultats|bilan|impact|combien famille|combien maison|combien jeunes|combien mere|ar9am|ارقام|حصيلة|نتائج|lar9am|نتائجها|figures|results|statistics|numbers|how many families|how many houses",
    question: [
      "Quels sont ses résultats ?",
      "Chno homa lar9am dyalha ?",
      "ما هي نتائجها؟",
      "What are its results?"
    ],
    reponse: [
      "Chiffres publiés par l’association :\n• 6 villages, 64 maisons et appartements familiaux\n• 1,100 enfants pris en charge dans les villages, y compris les adultes devenus indépendants\n• 559 jeunes adultes indépendants et insérés\n• 713 familles et 2,139 enfants aidés par le renforcement des familles",
      "Lar9am li nchrat ljam3iya :\n• 6 villages, 64 dar w appartement\n• 1,100 tfl tkellfat bihom f les villages, m3a li kebro w sta9lo\n• 559 chabb w chabba sta9lo w dakhlo l khedma\n• 713 3a2ila w 2,139 tfl t3awno f programme dyal l3a2ilat",
      "أرقام نشرتها الجمعية:\n• 6 قرى و64 بيتا وشقة عائلية\n• 1,100 طفل تم التكفل بهم في القرى، بمن فيهم من أصبحوا مستقلين\n• 559 شابا وشابة مستقلون ومندمجون\n• 713 أسرة و2,139 طفلا استفادوا من برنامج تقوية الأسر",
      "Figures published by the association:\n• 6 villages, 64 family houses and apartments\n• 1,100 children cared for in the villages, including adults who are now independent\n• 559 independent young adults\n• 713 families and 2,139 children helped by family strengthening"
    ],
    lien: [
      "Chiffres-clés officiels",
      "https://www.sos-maroc.org/chiffres-cles/"
    ],
    suite: [
      "jeunes",
      "familles",
      "argent"
    ]
  },
  ambassadeurs: {
    mots: "!ambassadeur|celebrite|!gad|!elmaleh|!aboukhlal|parrain celebre|mchahir|سفير|مشاهير|السفراء|!ambassadors|celebrities|famous",
    question: [
      "Qui sont les ambassadeurs ?",
      "Chkoun homa les ambassadeurs ?",
      "من هم السفراء؟",
      "Who are the ambassadors?"
    ],
    reponse: [
      "Le site officiel présente deux ambassadeurs : l’humoriste Gad Elmaleh et le footballeur Zakaria Aboukhlal.",
      "Site rasmi kaydkor jouj ambassadeurs : Gad Elmaleh (humoriste) w Zakaria Aboukhlal (la3ib dyal koora).",
      "يذكر الموقع الرسمي سفيرين: الفكاهي جاد المالح ولاعب كرة القدم زكرياء أبوخلال.",
      "The official site presents two ambassadors: comedian Gad Elmaleh and footballer Zakaria Aboukhlal."
    ],
    lien: [
      "Les ambassadeurs",
      "https://www.sos-maroc.org/ambassadeurs/"
    ],
    suite: [
      "utilite",
      "entreprise",
      "parrainage"
    ]
  },
  seisme: {
    mots: "!seisme|tremblement|!haouz|urgence 2023|zilzal|زلزال|الحوز|!earthquake",
    question: [
      "Qu’a-t-elle fait après le séisme ?",
      "Chno daret f zilzal ?",
      "ماذا فعلت بعد الزلزال؟",
      "What did it do after the earthquake?"
    ],
    reponse: [
      "Après le séisme du 8 septembre 2023 (magnitude 6,8), les équipes se sont mobilisées pendant 24 jours. Elles ont soutenu 4,674 familles et 3,878 enfants : tentes, couvertures, nourriture, soins et protection des enfants.",
      "Mn b3d zilzal dyal 8 septembre 2023 (6,8), lfer9a khdmat 24 yom. 3awnat 4,674 3a2ila w 3,878 tfl : khiyam, mlayat, makla, 3ilaj w 7imayat drari.",
      "بعد زلزال 8 شتنبر 2023 (6,8 درجات)، عملت الفرق لمدة 24 يوما ودعمت 4,674 أسرة و3,878 طفلا: خيام وأغطية وغذاء وعلاج وحماية للأطفال.",
      "After the earthquake of 8 September 2023 (magnitude 6.8), the teams worked for 24 days. They supported 4,674 families and 3,878 children with tents, blankets, food, care and child protection."
    ],
    lien: [
      "Bilan complet",
      "https://www.sos-maroc.org/crise-seisme/"
    ],
    suite: [
      "familles",
      "don",
      "chiffres"
    ]
  },
  villages: {
    mots: "ou village|combien village|liste village|villages|ville|villes|region|ch7al village|chhal mn village|قرى|قرية|كم قرية|اين القرى|fin village|ou etes|where village|where located|where villages|how many villages|list villages|cities|locations",
    question: [
      "Où sont les six villages ?",
      "Fin kaynin les villages ?",
      "أين توجد القرى؟",
      "Where are the six villages?"
    ],
    reponse: [
      "Il y a six villages d’enfants au Maroc :\n• Aït Ourir, près de Marrakech (1985)\n• Imzouren, près d’Al Hoceima (1989)\n• Dar Bouazza, près de Casablanca (2000)\n• El Jadida (2006)\n• Agadir (2008)\n• Dakhla (2025)",
      "Kaynin 6 villages f lmaghrib :\n• Aït Ourir, 7da Marrakech (1985)\n• Imzouren, 7da Al Hoceima (1989)\n• Dar Bouazza, 7da Casablanca (2000)\n• El Jadida (2006)\n• Agadir (2008)\n• Dakhla (2025)",
      "توجد ست قرى في المغرب:\n• آيت أورير قرب مراكش (1985)\n• إمزورن قرب الحسيمة (1989)\n• دار بوعزة قرب الدار البيضاء (2000)\n• الجديدة (2006)\n• أكادير (2008)\n• الداخلة (2025)",
      "There are six children’s villages in Morocco:\n• Aït Ourir, near Marrakech (1985)\n• Imzouren, near Al Hoceima (1989)\n• Dar Bouazza, near Casablanca (2000)\n• El Jadida (2006)\n• Agadir (2008)\n• Dakhla (2025)"
    ],
    lien: [
      "Voir les villages",
      "#villages"
    ],
    suite: [
      "aitourir",
      "dakhla",
      "visite"
    ]
  },
  aitourir: {
    mots: "!ait ourir|!ourir|!aitourir|!marrakech|mrrakch|ايت اورير|اورير|مراكش",
    question: [
      "Parle-moi d’Aït Ourir",
      "Goliya 3la Aït Ourir",
      "حدثني عن آيت أورير",
      "Tell me about Aït Ourir"
    ],
    reponse: [
      "Aït Ourir, près de Marrakech, est le premier village SOS du Maroc. Construit en 1985, il compte 14 maisons familiales, des ateliers éducatifs et une maison de service. Tél : 05 24 48 00 01.",
      "Aït Ourir, 7da Marrakech, howa lvillage SOS lowel f lmaghrib. Tbna f 1985, fih 14 dar, ateliers éducatifs w dar dyal service. Tél : 05 24 48 00 01.",
      "آيت أورير قرب مراكش هي أول قرية SOS في المغرب. بنيت سنة 1985 وتضم 14 بيتا عائليا وورشات تربوية ودارا للخدمات. الهاتف: 05 24 48 00 01.",
      "Aït Ourir, near Marrakech, is the first SOS village in Morocco. Built in 1985, it has 14 family homes, educational workshops and a service house. Tel: 05 24 48 00 01."
    ],
    lien: [
      "Voir les villages",
      "#villages"
    ],
    suite: [
      "visite",
      "villages",
      "don"
    ]
  },
  imzouren: {
    mots: "!imzouren|!hoceima|!rif|امزورن|الحسيمة|الريف",
    question: [
      "Parle-moi d’Imzouren",
      "Goliya 3la Imzouren",
      "حدثني عن إمزورن",
      "Tell me about Imzouren"
    ],
    reponse: [
      "Le village d’Imzouren, dans le Rif, a ouvert en 1989. Il compte 14 maisons familiales et des ateliers éducatifs. Certaines maisons accueillent les jeunes internes pendant les week-ends et les vacances. Tél : 05 39 80 60 10.",
      "Village dyal Imzouren, f Rif, t7ell f 1989. Fih 14 dar w ateliers éducatifs. Chi dyour kayste9blo chabab li f internat f weekend w l3otla. Tél : 05 39 80 60 10.",
      "افتتحت قرية إمزورن بالريف سنة 1989 وتضم 14 بيتا عائليا وورشات تربوية. تستقبل بعض البيوت الشباب الداخليين في نهاية الأسبوع والعطل. الهاتف: 05 39 80 60 10.",
      "The village of Imzouren, in the Rif, opened in 1989. It has 14 family homes and educational workshops. Some houses welcome young boarders at weekends and during holidays. Tel: 05 39 80 60 10."
    ],
    lien: [
      "Voir les villages",
      "#villages"
    ],
    suite: [
      "visite",
      "villages",
      "don"
    ]
  },
  darbouazza: {
    mots: "!dar bouazza|!bouazza|!casablanca|casa|بوعزة|الدار البيضاء|كازا",
    question: [
      "Parle-moi de Dar Bouazza",
      "Goliya 3la Dar Bouazza",
      "حدثني عن دار بوعزة",
      "Tell me about Dar Bouazza"
    ],
    reponse: [
      "Le village de Dar Bouazza, en périphérie de Casablanca, a ouvert en 2000. Il compte 12 maisons familiales et des ateliers éducatifs. Le Lieu de Vie, pour les jeunes à besoins spécifiques, se trouve aussi à Dar Bouazza. Le siège de l’association est à Casablanca.",
      "Village dyal Dar Bouazza, 7da Casablanca, t7ell f 2000. Fih 12 dar w ateliers éducatifs. « Lieu de Vie », l chabab b i7tiyajat khassa, 7ta howa f Dar Bouazza. Siège dyal ljam3iya kayn f Casablanca.",
      "افتتحت قرية دار بوعزة بضواحي الدار البيضاء سنة 2000 وتضم 12 بيتا عائليا وورشات تربوية. ويوجد بها أيضا « Lieu de Vie » للشباب ذوي الاحتياجات الخاصة. مقر الجمعية في الدار البيضاء.",
      "The village of Dar Bouazza, on the outskirts of Casablanca, opened in 2000. It has 12 family homes and educational workshops. The Lieu de Vie, for young people with special needs, is also in Dar Bouazza. The association’s head office is in Casablanca."
    ],
    lien: [
      "Voir les villages",
      "#villages"
    ],
    suite: [
      "handicap",
      "visite",
      "contact"
    ]
  },
  eljadida: {
    mots: "!el jadida|!jadida|!doukkala|الجديدة|دكالة",
    question: [
      "Parle-moi d’El Jadida",
      "Goliya 3la El Jadida",
      "حدثني عن الجديدة",
      "Tell me about El Jadida"
    ],
    reponse: [
      "Le village d’El Jadida a ouvert en 2006, au cœur de la ville. Il compte 14 maisons familiales, 2 maisons intégrées et des ateliers éducatifs. Tél : 05 23 35 10 38.",
      "Village dyal El Jadida t7ell f 2006, f west lmdina. Fih 14 dar, 2 dyour intégrées w ateliers éducatifs. Tél : 05 23 35 10 38.",
      "افتتحت قرية الجديدة سنة 2006 في قلب المدينة، وتضم 14 بيتا عائليا وبيتين مدمجين وورشات تربوية. الهاتف: 05 23 35 10 38.",
      "The village of El Jadida opened in 2006, in the heart of the city. It has 14 family homes, 2 integrated houses and educational workshops. Tel: 05 23 35 10 38."
    ],
    lien: [
      "Voir les villages",
      "#villages"
    ],
    suite: [
      "visite",
      "villages",
      "don"
    ]
  },
  agadir: {
    mots: "!agadir|souss|اكادير|سوس",
    question: [
      "Parle-moi d’Agadir",
      "Goliya 3la Agadir",
      "حدثني عن أكادير",
      "Tell me about Agadir"
    ],
    reponse: [
      "Le village d’Agadir a ouvert en 2008, au cœur de la ville (rue Oued Ziz, Riad Assalam). Il compte 14 maisons familiales et des ateliers éducatifs. Une visite virtuelle est disponible sur le site officiel. Tél : 05 28 23 00 74.",
      "Village dyal Agadir t7ell f 2008, f west lmdina (rue Oued Ziz, Riad Assalam). Fih 14 dar w ateliers éducatifs. Kayna visite virtuelle f site rasmi. Tél : 05 28 23 00 74.",
      "افتتحت قرية أكادير سنة 2008 في قلب المدينة (زنقة واد زيز، رياض السلام) وتضم 14 بيتا عائليا وورشات تربوية. توجد زيارة افتراضية في الموقع الرسمي. الهاتف: 05 28 23 00 74.",
      "The village of Agadir opened in 2008, in the heart of the city (rue Oued Ziz, Riad Assalam). It has 14 family homes and educational workshops. A virtual tour is available on the official site. Tel: 05 28 23 00 74."
    ],
    lien: [
      "Visite virtuelle d’Agadir",
      "https://www.sos-maroc.org/visite-virtuelle-village-agadir/"
    ],
    suite: [
      "visite",
      "villages",
      "don"
    ]
  },
  dakhla: {
    mots: "!dakhla|sahara|dernier village|nouveau village|الداخلة|الصحراء|newest village|latest village",
    question: [
      "Parle-moi de Dakhla",
      "Goliya 3la Dakhla",
      "حدثني عن الداخلة",
      "Tell me about Dakhla"
    ],
    reponse: [
      "Dakhla est le sixième village et le premier dans les provinces du Sud. D’après le site officiel, il a ouvert en 2025 avec 8 maisons familiales, un espace culturel, des salles de musique, d’informatique et de danse, et des terrains de sport. Il accueille plus de 60 enfants.",
      "Dakhla hiya lvillage ssades w lowel f l’a9alim dyal janoub. 3la 7sab site rasmi, t7ell f 2025 b 8 dyour, espace culturel, 9a3at dyal musique, informatique w danse, w mla3eb. Fih ktar mn 60 tfl.",
      "الداخلة هي القرية السادسة والأولى في الأقاليم الجنوبية. حسب الموقع الرسمي افتتحت سنة 2025 وتضم 8 بيوت عائلية وفضاء ثقافيا وقاعات للموسيقى والمعلوميات والرقص وملاعب، وتستقبل أكثر من 60 طفلا.",
      "Dakhla is the sixth village and the first in the southern provinces. According to the official site, it opened in 2025 with 8 family homes, a cultural space, music, computer and dance rooms, and sports grounds. It is home to more than 60 children."
    ],
    lien: [
      "Voir les villages",
      "#villages"
    ],
    suite: [
      "villages",
      "visite",
      "don"
    ]
  },
  visite: {
    mots: "!visite|!visiter|!visites|aller voir|rendre visite|rencontrer enfants|venir|nzor|nzour|nzorhom|zyara|ziyara|nmchi|nji 3endkom|زيارة|ازور|نزور|!nzor|!nzour|!زيارة|!ازور|!visit|!visiting|come see|meet children",
    question: [
      "Peut-on visiter un village ?",
      "Wach n9der nzor chi village ?",
      "هل يمكن زيارة قرية؟",
      "Can I visit a village?"
    ],
    reponse: [
      "Oui, sur rendez-vous. Contactez le village le plus proche avant de venir : l’équipe vous dira si les enfants sont disponibles. Pour protéger les enfants, les photos sont interdites à l’intérieur des villages.",
      "Iyeh, walakin b rendez-vous. 3eyyet l lvillage l9rib lik 9bel ma tmchi : lfer9a ghadi tgolik wach drari kaynin. Bach n7miw drari, tsawer mamno3in ldakhel dyal les villages.",
      "نعم، بموعد مسبق. اتصلوا بأقرب قرية قبل المجيء ليخبركم الفريق إن كان الأطفال متفرغين. لحماية الأطفال، يمنع التصوير داخل القرى.",
      "Yes, by appointment. Contact the nearest village before you come: the team will tell you whether the children are available. To protect the children, photos are not allowed inside the villages."
    ],
    suite: [
      "villages",
      "contact",
      "benevole"
    ]
  },
  photos: {
    mots: "!photo|!photos|!filmer|photographier|tsawer|nsawer|tswira|droit image|صور|تصوير|!nsawer|!photos|!pictures|take pictures|!film",
    question: [
      "Peut-on prendre des photos ?",
      "Wach n9der nsawer ?",
      "هل يمكن التصوير؟",
      "Can I take photos?"
    ],
    reponse: [
      "Non. L’association demande de ne pas prendre de photos à l’intérieur des villages, par respect pour le bien-être et la sécurité des enfants.",
      "Lla. Ljam3iya katetlob mn nass ma ysawroch ldakhel dyal les villages, 7tiraman l ra7a w l2aman dyal drari.",
      "لا. تطلب الجمعية عدم التقاط الصور داخل القرى احتراما لراحة الأطفال وسلامتهم.",
      "No. The association asks people not to take photos inside the villages, out of respect for the children’s well-being and safety."
    ],
    suite: [
      "visite",
      "video",
      "contact"
    ]
  },
  enfants: {
    mots: "quels enfants|enfants arrivent|qui enfants|d ou viennent enfants|viennent enfants|enfants accueillis|orphelin|orphelins|abandonne|abandonnes|sans famille|chkoun drari|drari|wlad|ytama|enfants|اطفال|ايتام|يتيم|متخلى|which children|orphans|who are children|children come from|what children",
    question: [
      "Quels enfants sont accueillis ?",
      "Chkoun homa drari li kayste9blo ?",
      "من هم الأطفال المستفيدون؟",
      "Which children are cared for?"
    ],
    reponse: [
      "Deux groupes d’enfants. Ceux qui ont perdu leur famille, souvent venus d’orphelinats : ils vivent dans un village SOS. Et ceux qui vivent dans une grande précarité avec leur mère : l’association soutient la famille pour éviter l’abandon.",
      "Jouj dyal lmajmo3at. Drari li fe9do l3a2ila dyalhom, bzaf mnhom jayin mn lkhayriyat : kay3icho f village SOS. W drari li 3aychin f fe9r kbir m3a mhom : ljam3iya kat3awen l3a2ila bach ma ykonch takhalli.",
      "فئتان: أطفال فقدوا أسرهم، وكثير منهم كانوا في دور الأيتام، يعيشون في قرية SOS. وأطفال يعيشون في هشاشة كبيرة مع أمهم، فتدعم الجمعية الأسرة لتفادي التخلي عنهم.",
      "Two groups of children. Those who have lost their family, often coming from orphanages, live in an SOS village. Those who live in great hardship with their mother stay at home: the association supports the family to prevent abandonment."
    ],
    suite: [
      "mere",
      "combien",
      "duree"
    ]
  },
  combien: {
    mots: "combien enfant|combien enfants|nombre enfants|ch7al drari|chhal mn tfl|ch7al mn wld|كم طفل|عدد الاطفال|شحال|!how many children|!how many kids|number children",
    question: [
      "Combien d’enfants sont aidés ?",
      "Ch7al dyal drari kat3awen ?",
      "كم عدد الأطفال؟",
      "How many children are helped?"
    ],
    reponse: [
      "L’association indique avoir aidé 1,145 enfants à travers le Maroc en 2022, et avoir accompagné plus de 2,000 enfants depuis sa création.",
      "Ljam3iya katgol belli 3awnat 1,145 tfl f lmaghrib f 2022, w wakbat ktar mn 2,000 tfl mn nhar bdat.",
      "تفيد الجمعية بأنها ساعدت 1,145 طفلا عبر المغرب سنة 2022، ورافقت أكثر من 2,000 طفل منذ تأسيسها.",
      "The association says it helped 1,145 children across Morocco in 2022, and has supported more than 2,000 children since it was created."
    ],
    lien: [
      "Chiffres-clés officiels",
      "https://www.sos-maroc.org/chiffres-cles/"
    ],
    suite: [
      "chiffres",
      "enfants",
      "jeunes"
    ]
  },
  mere: {
    mots: "!mere sos|!maman sos|!meres sos|mere|meres|maman|mama|lom|devenir mere|assistante familiale|ام|امهات|الام|qui s occupe|qui occupe|امهات SOS|chkoun kaytkellef|!sos mothers|!sos mother|!sos moms|mother|mothers|who takes care|who looks after",
    question: [
      "Qui sont les mères SOS ?",
      "Chkoun homa les mères SOS ?",
      "من هن أمهات SOS؟",
      "Who are the SOS mothers?"
    ],
    reponse: [
      "Les mères SOS sont des femmes recrutées localement, formées et employées par l’association. Elles vivent au quotidien et à long terme avec les enfants qui leur sont confiés. Pour postuler, consultez la page Recrutements du site officiel.",
      "Les mères SOS homa 3yalat mn nafs lmante9a, kaytkawno w kaykhdmo m3a ljam3iya. Kay3icho kol nhar m3a drari, 3la lmada twila. Ila bghiti tkhdmi m3ahom, chofi page Recrutements f site rasmi.",
      "أمهات SOS نساء من المنطقة، تكوّنهن الجمعية وتشغلهن. يعشن يوميا وعلى المدى الطويل مع الأطفال. للترشح، راجعوا صفحة التوظيف في الموقع الرسمي.",
      "SOS mothers are women recruited locally, trained and employed by the association. They live every day, over the long term, with the children in their care. To apply, see the “Recrutements” page of the official site."
    ],
    lien: [
      "Recrutements",
      "https://www.sos-maroc.org/recrutements/"
    ],
    suite: [
      "maison",
      "emploi",
      "duree"
    ]
  },
  maison: {
    mots: "maison|maisons|vie quotidienne|comment vivent|journee|quotidien|habitent|dorment|kifach 3aychin|kay3icho|dar|dyour|بيت|يعيشون|الحياة اليومية|nhar drari|kaydiro drari|يعيش|3aychin|how live|how do children live|daily life|house|houses|home life",
    question: [
      "Comment vivent les enfants ?",
      "Kifach 3aychin drari ?",
      "كيف يعيش الأطفال؟",
      "How do the children live?"
    ],
    reponse: [
      "Un village compte environ 10 à 15 maisons. Dans chaque maison, à peu près 8 enfants grandissent ensemble avec une mère SOS, comme dans une famille. Ils vont à l’école, participent aux décisions qui les concernent et suivent des activités éducatives.",
      "Kol village fih te9riban 10 l 15 dar. F kol dar, chi 8 dyal drari kaykebro m3a ba3diyathom w m3a mère SOS, b7al 3a2ila. Kaymchiw l lmdrasa, kaycharko f l9ararat li katkhesshom w kaydiro ateliers.",
      "تضم القرية حوالي 10 إلى 15 بيتا. في كل بيت يكبر نحو 8 أطفال مع أم SOS مثل أسرة. يذهبون إلى المدرسة ويشاركون في القرارات التي تخصهم وفي أنشطة تربوية.",
      "A village has about 10 to 15 houses. In each one, around 8 children grow up together with an SOS mother, like a family. They go to school, take part in decisions that concern them and join educational activities."
    ],
    suite: [
      "mere",
      "ecole",
      "fratrie"
    ]
  },
  fratrie: {
    mots: "!fratrie|!freres|!soeurs|frere|soeur|separes|khot|khout|kho w khto|اخوة|اخوات|الاشقاء|lkhot|mjmo3in|الاخوة|!siblings|!brothers|!sisters",
    question: [
      "Les frères et sœurs restent-ils ensemble ?",
      "Wach lkhot kayb9aw mjmo3in ?",
      "هل يبقى الإخوة معا؟",
      "Do brothers and sisters stay together?"
    ],
    reponse: [
      "L’association agit pour ne pas séparer les frères et sœurs. Elle considère ce lien comme essentiel pour l’équilibre des enfants.",
      "Ljam3iya katdir jehdha bach lkhot ma ytfer9och. Kat3teber had l3ala9a mohimma bzaf l drari.",
      "تعمل الجمعية على عدم التفريق بين الإخوة، وتعتبر هذه الرابطة أساسية لتوازن الأطفال.",
      "The association works to keep brothers and sisters together. It sees this bond as essential for the children’s balance."
    ],
    lien: [
      "Présentation officielle",
      "https://www.sos-maroc.org/sos-villages-denfants-maroc/"
    ],
    suite: [
      "maison",
      "mere",
      "duree"
    ]
  },
  duree: {
    mots: "combien temps|duree prise en charge|jusqu age|jusqu a quel age|quel age|18 ans|apres 18|majorite|ch7al dyal l3am|7ta l ch7al|سن|حتى متى|7ta l ach|3mr|سن الاطفال|اي سن|!what age|turn 18|!until what age|!how old|how long stay|after 18|leave village",
    question: [
      "Jusqu’à quel âge sont-ils suivis ?",
      "7ta l ach mn 3mr ?",
      "إلى أي سن تتم مرافقتهم؟",
      "Until what age are they supported?"
    ],
    reponse: [
      "L’association a la tutelle légale des enfants jusqu’à 18 ans. Ensuite, elle les accompagne vers les études, un logement et un premier emploi. En moyenne, l’accompagnement dure 20 ans.",
      "Ljam3iya 3endha tutelle 9anoniya 3la drari 7ta l 18 3am. Mn b3d katwakebhom f 9raya, sokna w lkhedma lowla. F lmoyenne, lmowakaba kattol 20 3am.",
      "تتولى الجمعية الوصاية القانونية على الأطفال حتى سن 18. بعد ذلك ترافقهم في الدراسة والسكن وأول عمل. تدوم المرافقة في المتوسط 20 سنة.",
      "The association is the children’s legal guardian until they are 18. It then supports them towards studies, housing and a first job. On average, this support lasts 20 years."
    ],
    suite: [
      "jeunes",
      "ecole",
      "enfants"
    ]
  },
  ecole: {
    mots: "!ecole|!scolarite|scolaire|education|etudes|reussite|bac|baccalaureat|9raya|lmdrasa|madrasa|مدرسة|تعليم|دراسة|باكالوريا|kay9raw|9raw|يدرس|!school|studies|study|learn",
    question: [
      "Les enfants vont-ils à l’école ?",
      "Wach drari kay9raw ?",
      "هل يدرس الأطفال؟",
      "Do the children go to school?"
    ],
    reponse: [
      "Oui, tous les enfants sont scolarisés et suivis individuellement. En 2024, les villages d’Aït Ourir, d’Imzouren, d’El Jadida et de Dar Bouazza ont annoncé 100 % de réussite au primaire.",
      "Iyeh, ga3 drari kay9raw w 3endhom suivi fardi. F 2024, les villages dyal Aït Ourir, Imzouren, El Jadida w Dar Bouazza 3elno 100 % dyal naja7 f primaire.",
      "نعم، كل الأطفال متمدرسون ولهم تتبع فردي. في 2024 أعلنت قرى آيت أورير وإمزورن والجديدة ودار بوعزة نسبة نجاح 100% في الابتدائي.",
      "Yes, all the children go to school and are followed individually. In 2024, the villages of Aït Ourir, Imzouren, El Jadida and Dar Bouazza announced a 100% success rate in primary school."
    ],
    lien: [
      "Réussite scolaire 2024",
      "https://www.sos-maroc.org/reussite-scolaire/"
    ],
    suite: [
      "jeunes",
      "maison",
      "duree"
    ]
  },
  jeunes: {
    mots: "!youthcan|jeunes|insertion|autonomie|premier emploi|avenir enfants|formation|deviennent|chabab|mosta9bal|شباب|ادماج|مستقبل|استقلالية|ykebro|mn b3d ykebro|يصبح|young people|grow up|adults|become adults|future|first job|happens later",
    question: [
      "Que deviennent les jeunes ?",
      "Chno kaydiro mn b3d ma ykebro ?",
      "ماذا يصبح الشباب؟",
      "What happens to them as adults?"
    ],
    reponse: [
      "L’association prépare chaque jeune à l’autonomie : études, formation, stage, premier emploi. Le programme YouthCan!, lancé en 2018 avec des entreprises, les aide à trouver du travail. L’association compte 559 jeunes adultes indépendants et insérés.",
      "Ljam3iya katwejjed kol chabb bach ysta9el : 9raya, formation, stage, khedma lowla. Programme YouthCan!, li bda f 2018 m3a charikat, kay3awenhom yl9aw khedma. Ljam3iya katgol belli 559 chabb w chabba sta9lo.",
      "تهيئ الجمعية كل شاب للاستقلالية: دراسة وتكوين وتدريب وأول عمل. برنامج YouthCan! الذي أطلق سنة 2018 مع شركات يساعدهم على إيجاد عمل. وتذكر الجمعية 559 شابا وشابة مستقلين ومندمجين.",
      "The association prepares every young person for independence: studies, training, internship, first job. The YouthCan! programme, launched in 2018 with companies, helps them find work. The association counts 559 independent young adults."
    ],
    lien: [
      "Insertion des jeunes",
      "https://www.sos-maroc.org/insertion-socio-professionnelle-des-jeunes/"
    ],
    suite: [
      "duree",
      "entreprise",
      "ecole"
    ]
  },
  familles: {
    mots: "!renforcement|prevention abandon|prevenir abandon|eviter abandon|meres seules|familles pauvres|aide famille|familles|3a2ilat|l3a2ila|اسر|عائلات|التخلي|help families|!single mothers|poor families|!prevent abandonment|family strengthening",
    question: [
      "Aide-t-elle aussi les familles ?",
      "Wach kat3awen 7ta l3a2ilat ?",
      "هل تساعد الأسر أيضا؟",
      "Does it help families too?"
    ],
    reponse: [
      "Oui. Les programmes de renforcement de la famille aident des mères seules et des familles en détresse à garder leurs enfants : conseils, soins, scolarité, formation et aide pour gagner un revenu. 713 familles en ont bénéficié.",
      "Iyeh. Programmes de renforcement de la famille kay3awno mmat bo7dhom w 3a2ilat f da2i9a bach yb9aw m3a wladhom : nasa2i7, 3ilaj, 9raya, formation w mosa3ada bach ykhdmo. 713 3a2ila stafdat.",
      "نعم. تساعد برامج تقوية الأسرة الأمهات الوحيدات والأسر الهشة على الاحتفاظ بأطفالها: توجيه وعلاج وتمدرس وتكوين ودعم للحصول على دخل. استفادت 713 أسرة.",
      "Yes. The family strengthening programmes help single mothers and struggling families keep their children: advice, health care, schooling, training and help to earn an income. 713 families have benefited."
    ],
    lien: [
      "Prévenir l’abandon",
      "https://www.sos-maroc.org/lutter-en-amont-contre-labandon-des-enfants/"
    ],
    suite: [
      "danger",
      "enfants",
      "chiffres"
    ]
  },
  handicap: {
    mots: "!handicap|!handicapes|besoins specifiques|besoins speciaux|lieu de vie|i3a9a|اعاقة|احتياجات خاصة|!i7tiyajat|!khassa|!disability|!disabled|!special needs",
    question: [
      "Et les jeunes à besoins spécifiques ?",
      "W chabab b i7tiyajat khassa ?",
      "والشباب ذوو الاحتياجات الخاصة؟",
      "What about young people with special needs?"
    ],
    reponse: [
      "Le Lieu de Vie, ouvert en 2002 à Dar Bouazza, accueille des jeunes à besoins spécifiques qui ont grandi dans les villages. 14 jeunes y vivent dans des maisons familiales, avec un accompagnement individuel, des ateliers et des formations.",
      "Lieu de Vie, li t7ell f 2002 f Dar Bouazza, kayste9bel chabab b i7tiyajat khassa li kebro f les villages. 14 chabb 3aychin fih, m3a mowakaba fardiya, ateliers w formations.",
      "يستقبل « Lieu de Vie » الذي افتتح سنة 2002 بدار بوعزة شبابا من ذوي الاحتياجات الخاصة كبروا في القرى. يعيش فيه 14 شابا مع مرافقة فردية وورشات وتكوين.",
      "The Lieu de Vie, opened in 2002 in Dar Bouazza, welcomes young people with special needs who grew up in the villages. 14 young people live there in family homes, with individual support, workshops and training."
    ],
    lien: [
      "Le Lieu de Vie",
      "https://www.sos-maroc.org/le-lieu-de-vie/"
    ],
    suite: [
      "darbouazza",
      "jeunes",
      "enfants"
    ]
  },
  sante: {
    mots: "sante|medecin|soins|malade|psychologue|nourriture enfants|mangent|se7a|tbib|صحة|طبيب|علاج|soigne|soignes|soigner|kaytdawaw|الصحية|رعايتهم|enfants mangent quoi|makla drari|health|doctor|sick|food children|eat|medical care",
    question: [
      "Comment sont-ils soignés ?",
      "Kifach kaytdawaw ?",
      "كيف تتم رعايتهم الصحية؟",
      "How is their health looked after?"
    ],
    reponse: [
      "La prise en charge couvre l’alimentation, la santé, l’habillement et la scolarité. Une équipe pluridisciplinaire suit les enfants dans chaque village.",
      "Takafol kayghetti lmakla, se7a, l7wayj w 9raya. F kol village kayna équipe pluridisciplinaire katteb3 drari.",
      "يشمل التكفل التغذية والصحة واللباس والتمدرس. ويتابع فريق متعدد التخصصات الأطفال في كل قرية.",
      "Care covers food, health, clothing and schooling. A multidisciplinary team follows the children in each village."
    ],
    suite: [
      "maison",
      "parrainage",
      "handicap"
    ]
  },
  vacances: {
    mots: "!vacances|!colonie|!colonies|loisirs|activites|sport|jeux|l3otla|عطلة|مخيم|انشطة|رياضة|!holidays|!holiday|!summer camp|activities|hobbies|play",
    question: [
      "Partent-ils en vacances ?",
      "Wach kaymchiw l l3otla ?",
      "هل يذهبون في العطلة؟",
      "Do they go on holiday?"
    ],
    reponse: [
      "Oui. Des partenaires offrent des colonies de vacances. À l’été 2024, des enfants sont partis à Ifrane, Agadir, Mohammedia et Imouzzer Kandar. Les villages proposent aussi du jardinage, des arts plastiques et du sport.",
      "Iyeh. Partenaires kay3tiw colonies de vacances. F sif 2024, drari mchaw l Ifrane, Agadir, Mohammedia w Imouzzer Kandar. F les villages kayn 7ta jardinage, rasm w sport.",
      "نعم. يقدم الشركاء مخيمات صيفية. في صيف 2024 ذهب أطفال إلى إفران وأكادير والمحمدية وإيموزار كندر. وتقترح القرى أيضا البستنة والفنون والرياضة.",
      "Yes. Partners offer holiday camps. In summer 2024, children went to Ifrane, Agadir, Mohammedia and Imouzzer Kandar. The villages also offer gardening, art and sport."
    ],
    lien: [
      "Colonies de vacances 2024",
      "https://www.sos-maroc.org/colonies-de-vacances/"
    ],
    suite: [
      "maison",
      "ecole",
      "entreprise"
    ]
  },
  danger: {
    mots: "!danger|!maltraitance|!violence|!viol|!frappe|signaler|enfant rue|enfant battu|urgence enfant|2511|khatar|3onf|kaydrbo|خطر|عنف|تبليغ|اعتداء|!maltraite|!maltraitee|battu|dort rue|dans rue|harcelement|!child abuse|!abuse|!abused|!report abuse|!beaten|street child|!emergency|!hurt",
    question: [
      "Que faire pour un enfant en danger ?",
      "Chno ndir ila kan chi tfl f khatar ?",
      "ماذا أفعل لطفل في خطر؟",
      "What should I do if a child is in danger?"
    ],
    reponse: [
      "Si un enfant est en danger immédiat, appelez la police (19) ou la Gendarmerie royale (177).\nPour signaler une violence, appelez le 2511, numéro vert gratuit de l’Observatoire national des droits de l’enfant.\nCe chat est automatique : il ne transmet aucun signalement.",
      "Ila kan tfl f khatar daba, 3eyyet l police (19) wla Gendarmerie royale (177).\nBach tbellegh 3la chi 3onf, 3eyyet l 2511, numéro vert fabor dyal Observatoire national des droits de l’enfant.\nHad chat automatique : ma kaysifet 7ta tabligh.",
      "إذا كان الطفل في خطر فوري، اتصلوا بالشرطة (19) أو الدرك الملكي (177).\nللتبليغ عن عنف، اتصلوا بالرقم الأخضر المجاني 2511 للمرصد الوطني لحقوق الطفل.\nهذه المحادثة آلية ولا ترسل أي تبليغ.",
      "If a child is in immediate danger, call the police (19) or the Royal Gendarmerie (177).\nTo report violence, call 2511, the free hotline of the National Observatory for Children’s Rights.\nThis chat is automatic: it does not pass on any report."
    ],
    suite: [
      "placer",
      "contact",
      "familles"
    ]
  },
  placer: {
    mots: "!placer enfant|confier enfant|admission|inscrire enfant|faire entrer enfant|accueillir mon enfant|ndakhel wldi|ndekhel tfl|n7et wldi|je ne peux pas elever|ادخال طفل|تسجيل طفل|قبول طفل|!entrust child|!place child|!child admitted|cannot raise",
    question: [
      "Comment confier un enfant ?",
      "Kifach ndakhel chi tfl l village ?",
      "كيف يتم قبول طفل؟",
      "How can a child be admitted?"
    ],
    reponse: [
      "Le site officiel ne décrit pas la procédure d’admission. Contactez directement le bureau national au 05 22 80 10 81 ou à info@sos-maroc.org : l’équipe étudie chaque situation. Elle aide aussi des familles à garder leurs enfants.",
      "Site rasmi ma kaychre7ch procédure dyal l’admission. 3eyyet nichan l bureau national 05 22 80 10 81 wla sifet l info@sos-maroc.org : lfer9a katchof kol 7ala. W kat3awen 7ta l3a2ilat bach yb9aw m3a wladhom.",
      "لا يشرح الموقع الرسمي مسطرة القبول. اتصلوا مباشرة بالمكتب الوطني على 05 22 80 10 81 أو info@sos-maroc.org ليدرس الفريق الحالة. كما تساعد الجمعية الأسر على الاحتفاظ بأطفالها.",
      "The official site does not describe the admission procedure. Contact the national office directly on 05 22 80 10 81 or at info@sos-maroc.org: the team studies each situation. It also helps families keep their children."
    ],
    suite: [
      "familles",
      "danger",
      "contact"
    ]
  },
  kafala: {
    mots: "!adopter|!adoption|!kafala|!kafil|ntebenna|tabanni|tbenna|التبني|كفالة طفل|اتبنى|الكفالة|!ntbna|!ntkeffel|ntkefel|التكفل|تكفل بطفل|اتكفل|!adopt|!adopting|!foster",
    question: [
      "Peut-on adopter un enfant ?",
      "Wach n9der ntkeffel b chi tfl ?",
      "هل يمكن التكفل بطفل؟",
      "Can I adopt a child?"
    ],
    reponse: [
      "Au Maroc, on parle de kafala (loi 15-01) : la demande se fait auprès du juge des tutelles, pas auprès de ce site. Les villages SOS sont un autre modèle : l’enfant grandit dans une maison SOS. Pour l’aider à distance, vous pouvez devenir parrain.",
      "F lmaghrib kayna l kafala (9anon 15-01) : talab kaytdar 3end juge des tutelles, machi f had lsite. Les villages SOS modèle akhor : tfl kaykber f dar SOS. Bach t3awno mn b3id, t9der tkon parrain.",
      "في المغرب نتحدث عن الكفالة (القانون 15-01): يقدم الطلب إلى قاضي شؤون القاصرين وليس عبر هذا الموقع. قرى SOS نموذج آخر يكبر فيه الطفل في بيت SOS. لمساعدته عن بعد يمكنكم أن تصبحوا كفلاء ماليين (parrainage).",
      "In Morocco this is called kafala (law 15-01): the request goes to the guardianship judge, not to this site. SOS villages are a different model: the child grows up in an SOS home. To help from a distance, you can become a sponsor."
    ],
    suite: [
      "parrainage",
      "enfants",
      "contact"
    ]
  },
  don: {
    mots: "!faire un don|aider enfants|veux aider|bghit n3awen drari|!faire don|donner|don|dons|aider|soutenir|comment aider|ntberre3|natabara3|tabaro3|tberra3|nsa3ed|n3awen|donate|تبرع|اتبرع|التبرع|اساعد|مساعدة|ntbra3|n3awn|n3awnhom|bghit n3ti|je peux aider|تبرعات|ntberra3|!donate|!donation|!make donation|!how can i help|want help|give money|support children",
    question: [
      "Comment faire un don ?",
      "Kifach ntberre3 ?",
      "كيف أتبرع؟",
      "How do I donate?"
    ],
    reponse: [
      "Sur ce site :\n1. Choisissez un type de don et un montant sur l’accueil.\n2. Créez votre compte : l’équipe le valide.\n3. Envoyez votre don : vous recevez une notification dès qu’il est accepté.\nRien n’est prélevé en ligne. Ce site n’est pas le site officiel ; pour un don direct à l’association, passez par sos-maroc.org.",
      "F had lsite :\n1. Khtar no3 dyal tabaro3 w lmontant f l’accueil.\n2. Dir compte : l’équipe kat9eblo.\n3. Sifet tabaro3 dyalk : katjik notification mlli yt9bel.\nMa kaytkhelles walo en ligne. Had lsite machi howa rasmi ; bach ttberre3 nichan l ljam3iya, dkhol l sos-maroc.org.",
      "في هذا الموقع:\n1. اختاروا نوع التبرع والمبلغ في الصفحة الرئيسية.\n2. أنشئوا حسابا ليوافق عليه الفريق.\n3. أرسلوا التبرع وسيصلكم إشعار عند قبوله.\nلا يتم أي اقتطاع عبر الإنترنت. هذا الموقع غير رسمي؛ للتبرع مباشرة للجمعية زوروا sos-maroc.org.",
      "On this site:\n1. Choose a donation type and an amount on the home page.\n2. Create your account: the team approves it.\n3. Send your donation: you get a notification as soon as it is accepted.\nNothing is charged online. This is not the official site; to give directly to the association, go to sos-maroc.org."
    ],
    lien: [
      "Choisir mon don",
      "#dons"
    ],
    suite: [
      "typesdon",
      "parrainage",
      "argent"
    ]
  },
  officiel: {
    mots: "!rib|!virement|!cheque|carte bancaire|payer|paiement|compte bancaire|don direct|don en ligne|prelevement|nkhelles|khlas|ch9a|banque|حساب بنكي|تحويل|شيك|الدفع|بطاقة|!payer|!nkhelles|ادفع|دفع التبرع|kifach nkhelles|!pay|!payment|!bank account|!bank transfer|!credit card|pay online",
    question: [
      "Comment payer un don ?",
      "Kifach nkhelles tabaro3 ?",
      "كيف أدفع التبرع؟",
      "How do I pay for a donation?"
    ],
    reponse: [
      "Ce site ne prend aucun paiement. L’association accepte les dons par carte bancaire, par virement et par chèque. Les numéros de compte sont sur sa page officielle : vérifiez-les toujours là-bas avant un virement.",
      "Had lsite ma kayakhod 7ta khlas. Ljam3iya kat9bel tabaro3 b carte bancaire, virement wla chèque. Les RIB kaynin f page rasmiya dyalha : dima t2akked mnhom temma 9bel ma tsifet lflous.",
      "هذا الموقع لا يستقبل أي أداء. تقبل الجمعية التبرع بالبطاقة البنكية أو التحويل أو الشيك. أرقام الحسابات في صفحتها الرسمية، تأكدوا منها هناك دائما قبل أي تحويل.",
      "This site takes no payments. The association accepts donations by bank card, transfer and cheque. Account numbers are on its official page: always check them there before making a transfer."
    ],
    lien: [
      "Page de don officielle",
      "https://www.sos-maroc.org/faire-un-don/"
    ],
    suite: [
      "don",
      "argent",
      "zakat"
    ]
  },
  typesdon: {
    mots: "!nature|type don|types dons|vetement|vetements|nourriture|jouets|livres|cartable|materiel|fourniture|medicament|7wayj|lmakla|l3ab|ملابس|طعام|لعب|كتب|عينية|انواع|que donner|quoi donner|n3ti 7wayj|n3ti l7wayj|n9der n3ti|n9dr n3ti|اقدم|donner objets|hwayj|!what can i give|!what can i donate|!clothes|!toys|!books|!food donation|!donate clothes|items|supplies",
    question: [
      "Que peut-on donner ?",
      "Chno n9der n3ti ?",
      "ماذا يمكن أن أقدم؟",
      "What can I give?"
    ],
    reponse: [
      "Sur ce site, vous pouvez proposer : {types}. L’association accepte les dons en nature utiles au quotidien, comme la nourriture, les vêtements et les produits d’hygiène. Elle précise que l’argent est plus facile à partager équitablement entre les familles.",
      "F had lsite t9der t9tare7 : {types}. Ljam3iya kat9bel l7wayj li kaynef3o kol nhar : makla, 7wayj w produits d’hygiène. W katgol belli lflous sahel bach ytt9esmo b l3dl bin l3a2ilat.",
      "في هذا الموقع يمكنكم اقتراح: {types}. تقبل الجمعية التبرعات العينية المفيدة يوميا كالغذاء والملابس ومواد النظافة، وتوضح أن المال أسهل في التوزيع العادل بين الأسر.",
      "On this site, you can offer: {types}. The association accepts useful everyday items such as food, clothes and hygiene products. It explains that money is easier to share fairly between families."
    ],
    lien: [
      "Choisir mon don",
      "#dons"
    ],
    suite: [
      "don",
      "montant",
      "parrainage"
    ]
  },
  montant: {
    mots: "montant minimum|minimum|maximum|combien donner|petit don|montant|a9al|ch7al n3ti|10 dh|اقل مبلغ|الحد الادنى|كم اتبرع|!minimum amount|!how much|!minimum donation|smallest",
    question: [
      "Quel est le montant minimum ?",
      "Ch7al a9al montant ?",
      "ما هو أقل مبلغ؟",
      "What is the minimum amount?"
    ],
    reponse: [
      "Sur ce site, un don va de 10 DH à 1,000,000 DH. Pour un don d’objets, indiquez leur valeur estimée.",
      "F had lsite, tabaro3 mn 10 DH 7ta l 1,000,000 DH. Ila bghiti t3ti chi 7aja, kteb l9ima dyalha te9riban.",
      "في هذا الموقع يتراوح التبرع بين 10 دراهم و1,000,000 درهم. بالنسبة للتبرع العيني، اكتبوا قيمته التقديرية.",
      "On this site, a donation goes from 10 DH to 1,000,000 DH. If you give items, enter their estimated value."
    ],
    lien: [
      "Choisir mon don",
      "#dons"
    ],
    suite: [
      "don",
      "typesdon",
      "parrainage"
    ]
  },
  argent: {
    mots: "utilisez argent|utilisation argent|ou va argent|ou va mon argent|mon argent|transparence|81|frais gestion|fin kaymchiw lflous|fin katmchi|flous|lflous|اين تذهب|اموال|شفافية|!where money|!where does money go|!money used|spent|!how is money",
    question: [
      "Où va l’argent des dons ?",
      "Fin kaymchiw lflous ?",
      "أين تذهب أموال التبرعات؟",
      "Where does the money go?"
    ],
    reponse: [
      "L’association indique que 81 DH sur 100 vont directement à la prise en charge des enfants. Les 19 DH restants financent la communication et la collecte de fonds.",
      "Ljam3iya katgol belli 81 DH mn kol 100 DH kaymchiw nichan l drari. 19 DH li b9aw kaymchiw l communication w jam3 tabaro3at.",
      "تفيد الجمعية بأن 81 درهما من كل 100 تذهب مباشرة للتكفل بالأطفال، والباقي (19 درهما) للتواصل وجمع التبرعات.",
      "The association says that 81 DH out of every 100 go directly to the children’s care. The remaining 19 DH pay for communication and fundraising."
    ],
    lien: [
      "FAQ officielle",
      "https://www.sos-maroc.org/faq/"
    ],
    suite: [
      "impots",
      "utilite",
      "chiffres"
    ]
  },
  parrainage: {
    mots: "!parrainer|!combien parrainer|!ch7al nparraini|!parrainage|!parrain|!marraine|nparraini|chaque mois|mensuel|kol chher|الرعاية|شهري|كل شهر|كفيل|اكفل|كفل طفلا|!nparraini|!sponsor child|!much sponsor child|!sponsorship|!sponsoring|every month|monthly",
    question: [
      "Comment parrainer un enfant ?",
      "Kifach nparraini chi tfl ?",
      "كيف أكفل طفلا ماديا؟",
      "How do I sponsor a child?"
    ],
    reponse: [
      "Parrainer, c’est donner une somme chaque mois. Exemples de l’association :\n• 200 DH : santé d’une fratrie\n• 600 DH : alimentation d’un enfant\n• 1,200 DH : tous les besoins d’un enfant\nVous choisissez le montant et recevez des nouvelles régulières. Inscription au 05 22 80 10 81 ou sur le site officiel.",
      "Parrainage ya3ni t3ti montant kol chher. Amtila dyal ljam3iya :\n• 200 DH : se7a dyal lkhot\n• 600 DH : makla dyal tfl wa7ed\n• 1,200 DH : ga3 i7tiyajat dyal tfl\nNta li katkhtar lmontant, w kayjiwk akhbar b intidam. Tsejjel f 05 22 80 10 81 wla f site rasmi.",
      "الرعاية المالية هي مبلغ شهري. أمثلة من الجمعية:\n• 200 درهم: صحة مجموعة إخوة\n• 600 درهم: تغذية طفل\n• 1,200 درهم: كل حاجيات طفل\nتختارون المبلغ وتتوصلون بأخبار منتظمة. التسجيل على 05 22 80 10 81 أو في الموقع الرسمي.",
      "Sponsoring means giving an amount every month. The association’s examples:\n• 200 DH: health care for a group of siblings\n• 600 DH: food for one child\n• 1,200 DH: all of one child’s needs\nYou choose the amount and receive regular news. Sign up on 05 22 80 10 81 or on the official site."
    ],
    lien: [
      "Parrainer un enfant",
      "https://www.sos-maroc.org/parrainer-un-enfant/"
    ],
    suite: [
      "arreter",
      "argent",
      "visite"
    ]
  },
  arreter: {
    mots: "arreter parrainage|stopper|situation financiere|changer parrainage|suspendre|n7bes parrainage|n7bes|توقيف|ايقاف|!arreter|!n7bes|!ايقاف|!stop sponsorship|!stop sponsoring|!cancel sponsorship|!change sponsorship",
    question: [
      "Peut-on arrêter un parrainage ?",
      "Wach n9der n7bes parrainage ?",
      "هل يمكن إيقاف الرعاية؟",
      "Can I stop a sponsorship?"
    ],
    reponse: [
      "Oui. Si votre situation change, vous pouvez modifier votre contribution ou en parler avec l’association à tout moment : 05 22 80 10 81 ou info@sos-maroc.org.",
      "Iyeh. Ila tbeddlat l7ala dyalk, t9der tbeddel lmontant wla thder m3a ljam3iya f ay we9t : 05 22 80 10 81 wla info@sos-maroc.org.",
      "نعم. إذا تغيرت ظروفكم يمكنكم تعديل المساهمة أو التواصل مع الجمعية في أي وقت: 05 22 80 10 81 أو info@sos-maroc.org.",
      "Yes. If your situation changes, you can adjust your contribution or talk to the association at any time: 05 22 80 10 81 or info@sos-maroc.org."
    ],
    suite: [
      "parrainage",
      "don",
      "contact"
    ]
  },
  zakat: {
    mots: "!zakat|!zakate|zakah|ramadan|sada9a|زكاة|الزكاة|صدقة|رمضان|!الزكاة|charity zakat",
    question: [
      "Peut-on donner sa Zakat ?",
      "Wach n9der n3ti zakat ?",
      "هل يمكن دفع الزكاة؟",
      "Can I give my Zakat?"
    ],
    reponse: [
      "Oui. L’association collecte la Zakat, avec une certification FINEOPOLIS (norme ZMS 6001). Elle finance les besoins essentiels, l’éducation et l’accompagnement des enfants. Le don se fait sur la page officielle.",
      "Iyeh. Ljam3iya katjme3 zakat, b certification FINEOPOLIS (norme ZMS 6001). Katmchi l lmakla, 9raya w lmowakaba dyal drari. Khelles f page rasmiya.",
      "نعم. تجمع الجمعية الزكاة بشهادة FINEOPOLIS (معيار ZMS 6001)، وتخصص للحاجيات الأساسية والتعليم ومرافقة الأطفال. يتم الدفع في الصفحة الرسمية.",
      "Yes. The association collects Zakat, with a FINEOPOLIS certification (ZMS 6001 standard). It funds essential needs, education and support for the children. You give on the official page."
    ],
    lien: [
      "Donner la Zakat",
      "https://www.sos-maroc.org/zakat/"
    ],
    suite: [
      "officiel",
      "argent",
      "parrainage"
    ]
  },
  impots: {
    mots: "!impot|!impots|!deductible|fiscal|recu|attestation|dariba|ضرائب|ضريبة|خصم|!dariba|kayn9es|!tax|!taxes|tax deductible|!receipt",
    question: [
      "Les dons sont-ils déductibles ?",
      "Wach tabaro3 kayn9es mn dariba ?",
      "هل تخصم التبرعات من الضرائب؟",
      "Are donations tax-deductible?"
    ],
    reponse: [
      "Pour un particulier, non. Pour une entreprise, oui : l’association est reconnue d’utilité publique, donc le don est déductible des charges. L’association envoie une attestation de don.",
      "L particulier, lla. L charika, iyeh : ljam3iya « d’utilité publique », donc tabaro3 kaynzel mn les charges. Ljam3iya katsifet attestation de don.",
      "بالنسبة للأفراد لا. بالنسبة للشركات نعم، لأن الجمعية ذات منفعة عامة، وترسل شهادة بالتبرع.",
      "For individuals, no. For companies, yes: the association is recognised as being of public utility, so the donation can be deducted from expenses. The association sends a donation certificate."
    ],
    suite: [
      "entreprise",
      "argent",
      "don"
    ]
  },
  benevole: {
    mots: "!benevole|!benevolat|volontaire|bénévoles|motatawi3|nttawe3|ntawe3|donner temps|متطوع|تطوع|!volunteer|!volunteering|give my time",
    question: [
      "Comment devenir bénévole ?",
      "Kifach nkon motatawi3 ?",
      "كيف أصبح متطوعا؟",
      "How do I become a volunteer?"
    ],
    reponse: [
      "Envoyez votre CV et un courrier à info@sos-maroc.org. Précisez ce que vous souhaitez faire et vos disponibilités. L’association cherche des personnes motivées qui s’engagent dans la durée.",
      "Sifet CV dyalk w message l info@sos-maroc.org. Kteb chno bghiti dir w imta nta msali. Ljam3iya kat9elleb 3la nass li 3endhom 7amas w kayb9aw modda twila.",
      "أرسلوا سيرتكم الذاتية ورسالة إلى info@sos-maroc.org مع توضيح ما تودون القيام به وأوقات فراغكم. تبحث الجمعية عن أشخاص متحمسين وملتزمين على المدى الطويل.",
      "Send your CV and a letter to info@sos-maroc.org. Say what you would like to do and when you are available. The association looks for motivated people who can commit over time."
    ],
    lien: [
      "Devenir bénévole",
      "https://www.sos-maroc.org/devenir-benevole/"
    ],
    suite: [
      "visite",
      "emploi",
      "contact"
    ]
  },
  entreprise: {
    mots: "!entreprise|!partenaire|!partenariat|!sponsor|rse|charika|charikat|شركة|شراكة|شريك|!company|!companies|!partnership|!business|!partner",
    question: [
      "Comment une entreprise peut-elle aider ?",
      "Kifach charika t9der t3awen ?",
      "كيف تساعد شركة؟",
      "How can a company help?"
    ],
    reponse: [
      "Une entreprise peut parrainer des enfants ou une maison, financer un projet, offrir des produits, ou proposer un stage aux jeunes. Sur ce site, choisissez « Une entreprise » à l’inscription. Pour un partenariat, contactez l’association.",
      "Charika t9der tparraini drari wla dar kamla, tmowel projet, t3ti produits, wla t3ti stage l chabab. F had lsite, khtar « Une entreprise » f l’inscription. L partenariat, twasel m3a ljam3iya.",
      "يمكن للشركة أن ترعى أطفالا أو بيتا، أو تمول مشروعا، أو تقدم منتجات، أو تمنح الشباب تدريبا. في هذا الموقع اختاروا « مقاولة » عند التسجيل. للشراكة تواصلوا مع الجمعية.",
      "A company can sponsor children or a house, fund a project, offer products, or give young people an internship. On this site, choose “A company” when you register. For a partnership, contact the association."
    ],
    lien: [
      "Devenir partenaire",
      "https://www.sos-maroc.org/devenir-partenaire/"
    ],
    suite: [
      "impots",
      "jeunes",
      "contact"
    ]
  },
  emploi: {
    mots: "!recrutement|!recrute|!postuler|travailler|offre emploi|stage|cv|khedma|nkhdem|توظيف|عمل|وظيفة|تدريب|!jobs|!hiring|!work with|!job offer|!internship|!apply",
    question: [
      "L’association recrute-t-elle ?",
      "Wach kayna chi khedma ?",
      "هل توجد فرص عمل؟",
      "Is the association hiring?"
    ],
    reponse: [
      "Les offres d’emploi et de stage sont publiées sur la page Recrutements du site officiel.",
      "Les offres dyal khedma w stage kaytnechro f page Recrutements dyal site rasmi.",
      "تنشر عروض العمل والتدريب في صفحة التوظيف بالموقع الرسمي.",
      "Job and internship offers are published on the “Recrutements” page of the official site."
    ],
    lien: [
      "Recrutements",
      "https://www.sos-maroc.org/recrutements/"
    ],
    suite: [
      "mere",
      "benevole",
      "contact"
    ]
  },
  contact: {
    mots: "!contact|!contacter|telephone|numero|appeler|email|mail|adresse|siege|horaire|horaires|ouvert|joindre|nemra|3eyyet|n3eyet|3onwan|اتصال|هاتف|رقم|عنوان|بريد|اتواصل|!twasel|ntwasel|!اتواصل|!nemra|!هاتف|adresse association|!telephone|!phone number|!address|opening hours|!reach|call|office",
    question: [
      "Comment contacter l’association ?",
      "Kifach ntwasel m3ahom ?",
      "كيف أتواصل مع الجمعية؟",
      "How do I contact the association?"
    ],
    reponse: [
      "Bureau national de l’association :\n• Téléphone : 05 22 80 10 81\n• Email : info@sos-maroc.org\n• Adresse : 21, rue de la Loire, quartier Les Crêtes, Polo, Casablanca\n• Accueil : en semaine, de 8h30 à 17h, sur rendez-vous",
      "Bureau national dyal ljam3iya :\n• Téléphone : 05 22 80 10 81\n• Email : info@sos-maroc.org\n• Adresse : 21, rue de la Loire, quartier Les Crêtes, Polo, Casablanca\n• Isti9bal : f simana, mn 8h30 l 17h, b rendez-vous",
      "المكتب الوطني للجمعية:\n• الهاتف: 05 22 80 10 81\n• البريد: info@sos-maroc.org\n• العنوان: 21 زنقة لا لوار، حي لي كريت، بولو، الدار البيضاء\n• الاستقبال: أيام الأسبوع من 8:30 إلى 17:00 بموعد",
      "National office of the association:\n• Phone: 05 22 80 10 81\n• Email: info@sos-maroc.org\n• Address: 21, rue de la Loire, Les Crêtes district, Polo, Casablanca\n• Opening hours: weekdays, 8:30 am to 5 pm, by appointment"
    ],
    lien: [
      "Page Contacts",
      "https://www.sos-maroc.org/contacts/"
    ],
    suite: [
      "visite",
      "reseaux",
      "villages"
    ]
  },
  reseaux: {
    mots: "!facebook|!instagram|!youtube|!linkedin|reseaux sociaux|newsletter|nouvelles|actualites|suivre association|انستغرام|فيسبوك|اخبار|nteb3 lakhbar|!اخبار|lakhbar|actualite|!social media|news|follow|updates",
    question: [
      "Où suivre l’actualité ?",
      "Fin nteb3 lakhbar ?",
      "أين أتابع الأخبار؟",
      "Where can I follow the news?"
    ],
    reponse: [
      "L’association est sur Facebook, Instagram, YouTube et LinkedIn : les liens sont en bas de cette page. Elle publie aussi une newsletter et un journal annuel, « La Voix des Enfants ».",
      "Ljam3iya kayna f Facebook, Instagram, YouTube w LinkedIn : les liens lta7t f had lpage. 3endha 7ta newsletter w journal kol 3am, « La Voix des Enfants ».",
      "الجمعية موجودة على فيسبوك وإنستغرام ويوتيوب ولينكد إن، والروابط أسفل هذه الصفحة. كما تصدر نشرة إخبارية ومجلة سنوية « La Voix des Enfants ».",
      "The association is on Facebook, Instagram, YouTube and LinkedIn: the links are at the bottom of this page. It also publishes a newsletter and a yearly magazine, “La Voix des Enfants”."
    ],
    lien: [
      "Actualités",
      "https://www.sos-maroc.org/actualites/"
    ],
    suite: [
      "contact",
      "association",
      "video"
    ]
  },
  urnes: {
    mots: "!urne|!especes|!urnes|animateur|centre commercial|gare|habilles bleu|donner especes|sando9|صندوق|نقدا|!snad9|!sando9|!صناديق|!donation box|!donation boxes|!cash",
    question: [
      "Où sont les urnes de dons ?",
      "Fin kaynin snad9 dyal tabaro3 ?",
      "أين توجد صناديق التبرع؟",
      "Where are the donation boxes?"
    ],
    reponse: [
      "Des urnes de dons sont installées dans tout le Royaume ; la liste est sur le site officiel. Attention : les animateurs en bleu, dans les gares et centres commerciaux, présentent le parrainage mais n’ont pas le droit de recevoir d’espèces, de chèques ou d’objets.",
      "Snad9 dyal tabaro3 kaynin f lmaghrib kaml ; la liste f site rasmi. Red balek : les animateurs b lzre9, f les gares w centres commerciaux, kaychar7o lparrainage walakin mamno3 3lihom yakhdo cash, chèques wla 7wayj.",
      "توجد صناديق تبرع في كل أنحاء المملكة واللائحة في الموقع الرسمي. تنبيه: المنشطون بالزي الأزرق في المحطات والمراكز التجارية يشرحون الرعاية ولا يحق لهم أخذ نقود أو شيكات أو أشياء.",
      "Donation boxes are placed all over the Kingdom; the list is on the official site. Please note: the staff in blue, in stations and shopping centres, present sponsorship but are not allowed to take cash, cheques or items."
    ],
    lien: [
      "Liste des urnes",
      "https://www.sos-maroc.org/urnes-de-dons/"
    ],
    suite: [
      "officiel",
      "parrainage",
      "don"
    ]
  },
  compte: {
    mots: "!creer compte|!inscription|!inscrire|s inscrire|connexion|connecter|devenir donateur|ndir compte|ntsejel|ndkhol|حساب|تسجيل|الدخول|!m inscrire|انشئ حساب|حسابا|!s inscrire|mon compte|!create account|!sign up|!register|!log in|!login|open account",
    question: [
      "Comment créer un compte ?",
      "Kifach ndir compte ?",
      "كيف أنشئ حسابا؟",
      "How do I create an account?"
    ],
    reponse: [
      "Cliquez sur « Devenir donateur », puis indiquez votre nom, email, téléphone, ville et un mot de passe de 8 caractères ou plus. L’équipe valide votre compte ; vous pourrez ensuite envoyer un don.",
      "Cliqui 3la « Devenir donateur », kteb smiya, email, téléphone, lmdina w mot de passe fih 8 7orof wla ktar. L’équipe kat9bel lcompte ; mn b3d t9der tsifet tabaro3.",
      "اضغطوا على « Devenir donateur » ثم أدخلوا الاسم والبريد والهاتف والمدينة وكلمة مرور من 8 أحرف أو أكثر. يوافق الفريق على الحساب ثم يمكنكم إرسال تبرع.",
      "Click “Become a donor”, then enter your name, email, phone, city and a password of 8 characters or more. The team approves your account; you can then send a donation."
    ],
    lien: [
      "Créer mon compte",
      "register.html"
    ],
    suite: [
      "validation",
      "don",
      "motdepasse"
    ]
  },
  validation: {
    mots: "!validation|valider|en attente|accepte|refuse|combien temps validation|suivre mon don|suivi don|notification|modifier don|annuler don|statut|imta y9eblo|en attente|قبول|انتظار|تتبع|!valider mon don|nteb3 tabaro3|!tabaro3 dyali|اتتبع|تبرعي|mon don attente|!track donation|!follow donation|!my donation|pending|approved|!status|!cancel donation",
    question: [
      "Comment suivre mon don ?",
      "Kifach nteb3 tabaro3 dyali ?",
      "كيف أتتبع تبرعي؟",
      "How do I track my donation?"
    ],
    reponse: [
      "Dans « Mon espace », chaque don affiche son statut : en attente, accepté ou refusé. Une notification arrive dès que l’équipe répond. Tant qu’un don est en attente, vous pouvez le modifier ou l’annuler.",
      "F « Mon espace », kol tabaro3 3endo statut : en attente, accepté wla refusé. Katjik notification mlli tjaweb l’équipe. Ma7ed tabaro3 en attente, t9der tbedlo wla tlghih.",
      "في « Mon espace » تظهر حالة كل تبرع: في الانتظار أو مقبول أو مرفوض. يصلكم إشعار فور الرد. ما دام التبرع في الانتظار يمكنكم تعديله أو إلغاؤه.",
      "In “My account”, each donation shows its status: pending, accepted or refused. You get a notification as soon as the team answers. While a donation is pending, you can edit or cancel it."
    ],
    lien: [
      "Ouvrir mon espace",
      "login.html"
    ],
    suite: [
      "compte",
      "don",
      "motdepasse"
    ]
  },
  donnees: {
    mots: "!donnees|vie privee|confidentialite|confidentiel|informations personnelles|securise|securite|ma3loumat|m3lomat|معلوماتي|بياناتي|خصوصية|!my data|!personal data|privacy|!personal information|secure",
    question: [
      "Que faites-vous de mes données ?",
      "Chno katdiro b ma3loumat dyali ?",
      "ماذا تفعلون ببياناتي؟",
      "What do you do with my data?"
    ],
    reponse: [
      "Ce site n’a pas de serveur : votre nom, email, téléphone, ville et vos dons restent dans ce navigateur, sur cet appareil. Votre mot de passe est haché. Les questions posées dans ce chat ne sont pas enregistrées.",
      "Had lsite ma 3endouch serveur : smiytek, email, téléphone, lmdina w tabaro3at dyalk kayb9aw f had navigateur, f had l’appareil. Lmot de passe mhachya. L2as2ila dyal had chat ma kaytsejlouch.",
      "هذا الموقع بدون خادم: يبقى الاسم والبريد والهاتف والمدينة والتبرعات في هذا المتصفح وعلى هذا الجهاز. كلمة المرور مشفرة. لا تُسجل أسئلة هذه المحادثة.",
      "This site has no server: your name, email, phone, city and donations stay in this browser, on this device. Your password is hashed. Questions asked in this chat are not saved."
    ],
    suite: [
      "compte",
      "validation",
      "site"
    ]
  },
  motdepasse: {
    mots: "!mot de passe|!password|oublie|mdp|nsit|code oublie|كلمة المرور|نسيت|!forgot|!forgot password|!reset password",
    question: [
      "J’ai oublié mon mot de passe",
      "Nsit lmot de passe",
      "نسيت كلمة المرور",
      "I forgot my password"
    ],
    reponse: [
      "Ce site n’a pas encore de réinitialisation automatique : un administrateur du site peut vous donner un nouveau mot de passe. Si vous êtes connecté, changez-le dans « Mon profil ».",
      "Had lsite ba9i ma fihch réinitialisation automatique : administrateur dyal lsite y9der y3tik mot de passe jdid. Ila nta connecté, bedlo f « Mon profil ».",
      "لا توجد بعد استعادة تلقائية: يمكن لمسؤول الموقع منحكم كلمة مرور جديدة. إذا كنتم متصلين، غيروها من « Mon profil ».",
      "This site has no automatic reset yet: a site administrator can give you a new password. If you are logged in, change it in “My profile”."
    ],
    suite: [
      "compte",
      "validation"
    ]
  },
  site: {
    mots: "!ce site|site officiel|site officielle|qui a fait site|statistiques site|donateurs site|collecte|combien collecte|had lsite|ch7al tjme3|chkoun dar lsite|هذا الموقع|الموقع الرسمي|!ar9am موقع|ارقام الموقع|ارقام هذا الموقع|c est site officiel|!this site|!this website|!official site|!who made",
    question: [
      "Quels sont les chiffres de ce site ?",
      "Ch7al tjme3 f had lsite ?",
      "ما هي أرقام هذا الموقع؟",
      "What are this site’s figures?"
    ],
    reponse: [
      "Sur ce site : {donateurs} donateurs, {dons} dons reçus et {montant} acceptés en {annee}. C’est un projet d’étudiants, non officiel : ces chiffres sont ceux du projet, pas ceux de l’association. Le site officiel est sos-maroc.org.",
      "F had lsite : {donateurs} donateur, {dons} don w {montant} t9eblo f {annee}. Hada projet dyal étudiants, machi rasmi : had lar9am dyal lprojet, machi dyal ljam3iya. Site rasmi howa sos-maroc.org.",
      "في هذا الموقع: {donateurs} متبرع و{dons} تبرع و{montant} مقبولة في {annee}. هذا مشروع طلبة غير رسمي، والأرقام تخص المشروع وليس الجمعية. الموقع الرسمي هو sos-maroc.org.",
      "On this site: {donateurs} donors, {dons} donations received and {montant} accepted in {annee}. It is an unofficial student project: these figures belong to the project, not to the association. The official site is sos-maroc.org."
    ],
    lien: [
      "Site officiel",
      "https://www.sos-maroc.org/"
    ],
    suite: [
      "don",
      "chiffres",
      "video"
    ]
  },
  video: {
    mots: "!video|!videos|etudiants|etudiant|clown|mascotte|spectacle|initiative|talaba|فيديو|طلبة|!vidéo|lvideo|lvidéo|!students|show mascots",
    question: [
      "Que montre la vidéo ?",
      "Chno f had lvidéo ?",
      "ماذا يظهر الفيديو؟",
      "What does the video show?"
    ],
    reponse: [
      "La vidéo de l’accueil montre la visite du groupe d’étudiants Development Digital 105 dans un village SOS : un spectacle, des mascottes et des jeux avec les enfants.",
      "Lvidéo f l’accueil katbeyyen zyara dyal groupe d’étudiants Development Digital 105 l village SOS : spectacle, mascottes w l3ab m3a drari.",
      "يظهر الفيديو زيارة مجموعة الطلبة Development Digital 105 إلى قرية SOS: عرض ودمى متحركة وألعاب مع الأطفال.",
      "The videos on the home page show the visit of the Development Digital 105 student group to an SOS village: a show, mascots and games with the children."
    ],
    lien: [
      "Voir la vidéo",
      "#initiative"
    ],
    suite: [
      "visite",
      "benevole",
      "don"
    ]
  }
};
