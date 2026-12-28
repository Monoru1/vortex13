# VORTEX, la légende en silence

Un musée imaginaire : vingt voitures réelles, quatre salles, un seul tube de lumière.

Le tube vient des studios de dessin automobile, où l'on juge une carrosserie à la façon dont elle déforme de longs reflets. Ici il éclaire les voitures, coupe les salles les unes des autres, sépare deux voitures que l'on compare et sert de curseur au temps.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build
npm run lint
npm run test:e2e   # CHROME=/chemin/vers/chrome pour utiliser un navigateur installé
```

| Dossier | Rôle |
| --- | --- |
| `src/stage` | Le moteur de lumière (WebGL2, sans bibliothèque), les couleurs de salle, le relais sans WebGL |
| `src/data` | Les voitures, les visites, les crédits. `null` = pas de mesure fiable trouvée |
| `src/ui`, `src/pages` | L'interface (React 18, React Router) |
| `public/voitures` | Pour chaque voiture : la photographie détourée, son relief estimé, son ombre |
| `public/prototypes` | Les trois directions écartées, consultables |
| `outils` | La chaîne qui prépare les photographies et relève les licences (Python) |
| `docs` | Direction artistique, médias et licences, sources, validation, journal |

Ce ne sont pas des modèles 3D : ce sont des photographies rééclairées. Le détail est dans `docs/DIRECTION-ARTISTIQUE.md`.

La branche `rebirth/v2` est une recette protégée. Le site historique et `main` ne sont pas modifiés.
