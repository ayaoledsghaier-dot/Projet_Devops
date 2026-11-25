PROJET : Gestion d'une école privée (HTML / CSS / JavaScript)

STRUCTURE (une fonctionnalité = une page + un fichier JS)
ecole-privee/
├── index.html           -> connexion
├── dashboard.html       -> accueil (statistiques + accès aux 4 pages)
├── css/
│   └── style.css
├── js/
│   ├── auth.js          -> login / logout / protection des pages
│   ├── data.js          -> données et fonctions partagées + menu
│   ├── dashboard.js     -> accueil
│   ├── eleves.js        -> fonctionnalité 1
│   ├── notes.js         -> fonctionnalité 2
│   ├── paiements.js     -> fonctionnalité 3
│   └── absences.js      -> fonctionnalité 4
└── pages/
    ├── eleves.html
    ├── notes.html
    ├── paiements.html
    └── absences.html

LANCEMENT : ouvrir index.html dans le navigateur.

COMPTES DÉMO
admin / admin123        (Directeur)
secretaire / sec123     (Secrétaire)

NOTE : données stockées dans le navigateur (localStorage). Connexion côté
client (projet pédagogique) : pour un vrai site il faut un backend + base de données.
