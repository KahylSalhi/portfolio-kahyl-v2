# Exploration visuelle — directions A, B, C

Maquettes statiques réalisées avant la spec 002, pour choisir la direction artistique.
Elles ne font pas partie de l'application React et ne modifient ni le site, ni la scène 3D,
ni `ancien-portfolio/`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `comparaison.html` | Captures A, B, C côte à côte, en ordinateur (1440 px) et en mobile portrait (390 px). |
| `index.html` | Les trois maquettes vivantes, réduites côte à côte. |
| `direction-a-le-fil.html` | A — éditorial clair, un câble relie la scène 3D aux sections. |
| `direction-b-la-baie.html` | B — immersif sombre, baie de brassage et voyants d'état. |
| `direction-c-la-topologie.html` | C — affiche et plan réseau, segments par technologie. |
| `base.css` | Polices locales, palette et habillage des planches. |
| `captures/` | 18 captures JPEG : 3 directions × 3 pages × 2 formats. |
| `verifier-maquettes.mjs` | Vérifie les maquettes et régénère les captures. |

Ouvrir les fichiers HTML directement dans un navigateur. Les polices sont chargées depuis
`node_modules/` et les images depuis `public/assets/` : `npm install` doit avoir été exécuté.

## Contenu

- Textes, statuts, technologies et légendes repris de `app/data/` ; captures approuvées uniquement.
- « BUILDING CONNECTIONS » est conservé. La scène 3D est représentée telle qu'elle existe.
- Les textes des fiches sont repris à l'identique ; leur réécriture est une étape séparée.
- Quelques titres de section sont des propositions à valider (par exemple « Une formation,
  des expériences de terrain. »).

## Vérification

```bash
node docs/exploration-visuelle/verifier-maquettes.mjs
```

Pour chaque maquette, en 1540 px et 390 px : images chargées et visibles, polices chargées,
absence de débordement horizontal et d'éléments hors planche, requêtes en échec et erreurs
console. Puis capture de chaque planche dans `captures/`.
