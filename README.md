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

- `src/scenes/hero.js` : le logo en 3D ; la barre du A est le balancier d'un métronome.
- `src/scenes/accordeon.js`, `piano.js`, `batterie.js` : les instruments, modélisés en code avec Three.js.
- `src/scenes/instruments.js` : le passage d'un instrument à l'autre au défilement.
- `src/tempo.js` : l'horloge commune. `src/audio.js` : les sons, synthétisés et joués seulement après un geste.

Sans WebGL, le logo est affiché en dessin et les textes restent complets. Avec « réduire les animations », rien ne bouge seul.

Le formulaire ouvre la messagerie du visiteur avec le message rédigé : il n'y a pas de serveur d'envoi.
