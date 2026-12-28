# Direction artistique

## L'idée

Un dessinateur automobile ne regarde pas une voiture : il regarde ce qu'elle fait à la lumière. Les studios promènent des rampes de tubes devant la carrosserie et lisent la ligne qui se déforme. VORTEX fait de ce tube son unique objet.

- **Il éclaire.** Le pointeur, le doigt ou le défilement déplacent le tube ; les reflets suivent le relief de la carrosserie.
- **Il coupe.** Passer d'une voiture à l'autre, d'une salle à l'autre, c'est laisser le tube traverser l'image. Les textes sont coupés par la même ligne.
- **Il mesure.** Il est le curseur de la frise, la séparation du face-à-face, la réglette des chiffres.

## Quatre univers, vingt affiches

Chaque voiture a sa couleur de mur, de sol et de lettre (`src/stage/env.ts`). Les salles se reconnaissent sans titre : tabac, vert anglais et paille pour les classiques ; aplats saturés de poster pour les supercars ; murs clairs de soufflerie pour les hypercars ; laboratoire de nuit pour les concept-cars. Le noir n'est utilisé que pour l'entrée, la fin des visites et le pied de page.

Le nom est peint sur le mur, derrière la voiture, en Dela Gothic One : large, basse, plantée au sol comme une voiture des années soixante-dix. Le texte courant est en Instrument Sans.

## Les trois directions essayées

Elles restent consultables sur la recette, avec les vraies images : `/prototypes/`.

| Direction | Idée | Ce qui a manqué | Ce qui est resté |
| --- | --- | --- | --- |
| A. Midnight Museum | Musée éteint, lampe de poche | Tout devient noir, les vingt voitures se ressemblent | L'entrée, la salle IV, « Éteindre la salle » |
| B. Mechanical Poetry | Papier, voiture en morceaux, vers | Le découpage gagne sur la voiture ; ne tient pas vingt fois | Les gros plans commentés, les textes courts |
| C. Beyond Speed | La carrosserie étirée par la vitesse | Une seule note, faite pour les hypercars | « La lancer à 490 km/h », la visite « Au-delà de 380 » |
| **D. Le tube** | Une lumière qui révèle, coupe et mesure | | Retenue |

## Ce qui est vrai, ce qui ne l'est pas

- Les voitures sont des photographies d'auteurs, détourées. Le relief a été estimé une fois par un modèle (Metric3D v2). L'éclairage est recalculé en direct. **Aucun modèle 3D n'est intégré**, et l'interface le dit.
- « Dessiner l'air » est un dessin, pas un calcul d'aérodynamique. L'interface le dit.
- Le son de synthèse des moteurs respecte l'ordre et la cadence des explosions, pas le timbre. Les enregistrements réels sont annoncés comme tels, avec leur modèle exact.
- Le musée est fictif. L'adresse, le téléphone, les horaires, les témoignages et les compteurs du site historique ont été retirés.

## Principes empruntés, jamais les formes

- Évaluation des surfaces par tunnels de tubes fluorescents (histoire du contrôle de surface en CAO, novedge.com ; documentation Autodesk Alias, « Reflection Lines »).
- Récit au défilement assumé pour une seule voiture (Maserati MC20, étude de cas des Webby Awards) : une idée par écran.
- Photographie slit-scan pour la vitesse. Affiches de grand prix pour l'aplat et la lettre.
