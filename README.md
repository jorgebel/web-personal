# Jorge Beltran Bravo — Portfolio

Site personnel de développeur web junior : présentation, compétences et formulaire de contact.

**Voir le site : [jorgebel.github.io/web-personal](https://jorgebel.github.io/web-personal/)**

## Pages

| Page | Contenu |
|---|---|
| Accueil (`index.html`) | Présentation, effet « machine à écrire », compétences et carrousel de la stack technique |
| À propos (`aproposdemoi.html`) | Parcours et profil |
| Contact (`contact.html`) | Formulaire de contact et lien LinkedIn |

## Fonctionnalités

- **Trilingue** : français, espagnol et anglais, avec mémorisation de la langue choisie (`localStorage`).
- **Responsive** : adapté au mobile, à la tablette et à l'ordinateur.
- **Formulaire de contact sans serveur** : validation côté client, protection anti-spam (champ piège et délai minimum) et envoi via [Web3Forms](https://web3forms.com).
- **Animations** au défilement (AOS) et carrousel (Slick).
- **Accessibilité** : lien d'évitement, attributs ARIA et messages d'erreur annoncés aux lecteurs d'écran.
- **Sécurité** : Content-Security-Policy, vérification d'intégrité (SRI) des bibliothèques chargées depuis un CDN et liens externes en `noopener`.

## Technologies

- HTML5, CSS3, JavaScript
- [Bootstrap 5.3](https://getbootstrap.com)
- [jQuery 3.7](https://jquery.com) et [Slick Carousel](https://kenwheeler.github.io/slick/)
- [AOS](https://michalsnik.github.io/aos/) (Animate On Scroll)
- Police [Inter](https://fonts.google.com/specimen/Inter)
- Hébergement : GitHub Pages

## Structure

```
web-personal/
├── index.html             Accueil
├── aproposdemoi.html      À propos
├── contact.html           Contact
├── assets/                Icônes du site (favicon)
├── css/styles.css         Styles
├── images/                Photo et logos
└── js/
    ├── i18n.js                    Traductions FR / ES / EN
    ├── main.js                    Scripts communs à toutes les pages
    ├── developpeur-web-accueil.js Effet « machine à écrire »
    ├── carousel-index.js          Carrousel de la stack technique
    └── formulaire.js              Validation et envoi du formulaire
```

## Lancer le site en local

C'est un site statique : aucune installation n'est nécessaire.

```bash
git clone https://github.com/jorgebel/web-personal.git
cd web-personal
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

> Le formulaire envoie les messages vers ma boîte mail grâce à la clé Web3Forms (`access_key`) de `contact.html`. Si vous réutilisez ce code, remplacez-la par votre propre clé, gratuite sur [web3forms.com](https://web3forms.com).

## Contact

- LinkedIn : [Jorge Beltran Bravo](https://www.linkedin.com/in/jorge-beltran-bravo-a00532193/)
- Formulaire : [jorgebel.github.io/web-personal/contact.html](https://jorgebel.github.io/web-personal/contact.html)

---

© 2026 Jorge Beltran Bravo. Tous droits réservés.
