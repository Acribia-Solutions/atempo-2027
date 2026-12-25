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

## Mettre à jour les informations

- **Tarifs et concert annuel** : `src/content.js`. Quand la date du concert est passée, la page l'indique toute seule.
- **Textes, téléphone, adresse** : `index.html` (le téléphone des boutons du concert est dans `src/main.js`).
- **Photos** : `src/photos/`.
- **Couleurs** : en haut de `src/style.css`.

## Organisation

- `index.html` : la page. `src/style.css` : la mise en forme.
- `src/main.js` : menu, calcul du tarif, concert, formulaire et effets au défilement.

Avec « réduire les animations », rien ne bouge au défilement.

Le formulaire ouvre la messagerie du visiteur avec le message rédigé : il n'y a pas de serveur d'envoi.
