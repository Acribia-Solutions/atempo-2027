# A Tempo 2027

Nouvelle version du site de l'école de musique A Tempo, à Lanester (accordéon, piano, batterie, orchestre).

## Lancer le site

```
npm install
npm run dev       # développement
npm run build     # site prêt à héberger, dans dist/
npm run preview   # vérifier dist/
```

`dist/` ne contient que des fichiers statiques : n'importe quel hébergeur convient.
`npm run build:single` produit une page HTML autonome dans `dist-single/`, pratique pour un aperçu.

## Mise en ligne

Le site est prévu pour GitHub Pages. Chaque fusion dans `main` le publie toute seule (`.github/workflows/publier.yml`), sauf s'il reste une information à compléter.

1. Dans **Settings > Pages**, choisir **Source : GitHub Actions**. Avec un compte GitHub gratuit, le dépôt doit être public.
2. Au même endroit, mettre `www.atempomusique.com` dans **Custom domain**.
3. Chez Wix, qui gère le domaine, modifier les enregistrements DNS :

| Type | Nom | Valeur |
| --- | --- | --- |
| A | (vide) | `185.199.108.153` |
| A | (vide) | `185.199.109.153` |
| A | (vide) | `185.199.110.153` |
| A | (vide) | `185.199.111.153` |
| CNAME | `www` | `acribia-solutions.github.io` |

Supprimer les anciens A (`185.230.63.x`) et l'ancien CNAME `www` (`cdn3.wixdns.net`), puis cocher **Enforce HTTPS** sur GitHub. Le domaine n'a pas d'adresse e-mail. Il reste enregistré chez Wix : il faut continuer à le renouveler, même sans l'abonnement au site.

Les anciennes adresses `/single-project` et `/blog` renvoient vers la nouvelle page (`public/`).

## Mettre à jour les informations

- **Tarifs et concert annuel** : `src/content.js`. Quand la date du concert est passée, la page l'indique toute seule.
- **Textes, téléphone, adresse** : `index.html` (le téléphone des boutons du concert est dans `src/main.js`).
- **Photos** : `src/photos/`. Image affichée lors d'un partage : `public/partage.jpg`.
- **Mentions légales** : `mentions-legales.html`.
- **Couleurs** : en haut de `src/style.css`.

## Organisation

- `index.html` : la page. `src/style.css` : la mise en forme.
- `src/main.js` : menu, calcul du tarif, concert, formulaire et effets au défilement.

Avec « réduire les animations », rien ne bouge au défilement.

Le formulaire envoie les messages par [Web3Forms](https://web3forms.com), gratuit jusqu'à 250 messages par mois. La clé (`cle`) dans `src/content.js` désigne l'adresse qui les reçoit : pour en changer, créer une nouvelle clé avec la nouvelle adresse.
