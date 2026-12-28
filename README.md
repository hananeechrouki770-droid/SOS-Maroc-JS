# SOS VILLAGES : projet 100 % JavaScript

Site de dons avec un espace donateur et un espace administrateur. Il n'y a pas de backend : ni PHP, ni MySQL, ni serveur. HTML, CSS et JavaScript suffisent.

## Ouvrir le site

- Double-cliquer sur `index.html`
- ou, avec XAMPP : http://localhost/SOS-Maroc-JS/

Une connexion Internet est nécessaire pour les polices, les icônes, les graphiques et les classes Tailwind.

## Comptes de démonstration

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Administrateur | admin@sosvillages.test | ebe822a465 |
| Donateur | donateur@sosvillages.test | d682e70d |

Pour voir les notifications en direct, ouvrir deux onglets du même navigateur : le donateur dans l'un, l'administrateur dans l'autre.

## Dossiers

| Dossier | Contenu |
| --- | --- |
| `*.html` | Une page par fichier. Elle charge seulement les scripts ; le contenu est fabriqué par JavaScript. |
| `css/` | Styles, un fichier par partie du site |
| `assets/` | Logo, photos et vidéos |
| `js/donnees/` | Données de départ, textes de l'accueil, réponses du chatbot, traductions en arabe et en anglais |
| `js/outils/` | Calculs et règles : données, comptes, notifications, statistiques, langues, chatbot |
| `js/composants/` | Fonctions qui renvoient du HTML : cartes, formulaires, tableaux, menus |
| `js/pages/` | Un fichier par page : `show` affiche la page, `send` traite ses formulaires |
| `js/interface/` | Animations, menus, carrousel 3D, graphiques, fenêtres |
| `js/exports/` | Création des fichiers Excel et Word |

## Comment ça marche

1. `outils/base.js` lit les données dans `localStorage`. À la première visite, `donnees/depart.js` les crée.
2. `outils/page.js` vérifie que l'utilisateur est connecté et qu'il a le bon rôle.
3. La fonction `show` de la page fabrique le HTML, puis `outils/langue.js` le traduit si nécessaire.
4. Quand un formulaire est envoyé, `send` vérifie les champs. `changer()` enregistre tout, ou rien en cas d'erreur.
5. L'événement `storage` prévient les autres onglets : la cloche est mise à jour sans recharger la page.

## Remettre les données de départ

Espace administrateur, page Paramètres, bouton « Réinitialiser ».

## Limites

- Les données restent dans un seul navigateur. Un don fait sur un ordinateur n'apparaît pas sur un autre.
- Sans serveur, la connexion sert à la démonstration : une personne qui connaît les outils du navigateur peut lire ou modifier les données. Un site réel doit vérifier les droits sur un serveur.
- Les donateurs, les dons et les montants sont fictifs. Aucun paiement n'est effectué.
