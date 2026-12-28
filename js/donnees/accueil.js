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
