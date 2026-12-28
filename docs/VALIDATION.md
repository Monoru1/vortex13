# Validation

Contrôles du 28 décembre 2026. Un contrôle non fait est écrit comme tel.

## Tests automatiques (`npm run test:e2e`)

14 scénarios : 16 pages sans erreur ni débord, les 20 fiches et leurs 60 détails, salles, tri, recherche, garage, cinéma, son, comparaison, studio, frise au clavier, relais sans WebGL, perte de contexte, visites, axe (WCAG 2.1 A et AA) sur 16 pages.

| Navigateur | Résultat |
| --- | --- |
| Chrome, ordinateur 1440 × 900 | 14 / 14 |
| Chrome, téléphone émulé (Pixel 7) | 14 / 14 |
| Chrome, mouvement réduit | 14 / 14 |
| Firefox | 13 / 13, perte de contexte non testable ici |
| WebKit | 14 / 14 après une reprise : le scénario de recherche a échoué une fois, puis réussi 4 fois sur 4 |

WebKit n'est pas un iPhone. **Aucun essai sur un vrai téléphone.**

## Vraie machine (PC de Ryad, Intel Iris Xe, 1920 px de large)

Sur la recette en ligne, scène active : 60 images par seconde en parcourant toute la fiche de la Veyron en 9 s, pire image à 36 ms ; 59 images par seconde sur l'accueil, pire image à 70 ms. Premier grand affichage : 1,3 s.

## Lighthouse (machine de test sans carte graphique, scène active)

| Page | Mobile | Ordinateur | Accessibilité | Bonnes pratiques |
| --- | --- | --- | --- | --- |
| Accueil | 86 à 89 | 100 | 100 | 100 |
| Fiche F40 | 87 | 100 | 100 | 100 |
| Voitures | 85 à 88 | 97 à 99 | 100 | 100 |
| Frise | 87 | 99 | 100 | 100 |

**L'objectif mobile de 90 n'est pas atteint** dans cette mesure. Affichage principal entre 1,8 et 2,4 s, décalage nul, environ 240 Ko transférés. Ce qui manque est du temps de blocage (390 à 520 ms), dû surtout à la compilation du rendu par un processeur ralenti quatre fois. La scène n'a pas été coupée pour améliorer la note. INP non mesuré : il faut de vrais visiteurs.

## Tailles vues à l'œil

360 × 800, 390 × 844, 768 × 1024, 1280 × 720, 1440 × 900, 1920 de large. 430 × 932 n'a pas été regardé séparément.

## Mémoire

Quatre tours de six pages : 4,6 puis 4,9 Mo de tas, 177 nœuds stables, jamais plus de six voitures en mémoire graphique.

## Limites connues

- Les reflets sont interprétés à partir d'une photographie, et non mesurés.
- La Type E et la Stratos Zero viennent d'images de 1 920 px : un peu moins nettes en gros plan.
- Six voitures n'ont pas d'enregistrement ; six extraits portent une cousine ou une variante de course, annoncée dans la page. Les quatorze sons ont été analysés automatiquement le 28 décembre (harmonicité, variation de régime, recherche de musique de fond, crêtes) et recoupés sur leur meilleure fenêtre : aucune musique, aucune saturation, aucun silence. Trois restent pauvres (Jesko 17,0, Veyron 17,3, Countach 17,8) faute de source meilleure. **Aucun son n'a été écouté par une personne** : l'analyse mesure la structure du signal, pas l'agrément. Voir docs/MEDIAS.md.
- Certaines photographies de salon montrent des visiteurs au second plan, et des plaques.

## Firefox et WebKit sur le commit e2981b5 — 28 décembre 2026, 17 h

Les binaires Playwright de Firefox et WebKit avaient disparu de la machine ; ils ont été
réinstallés (WebKit 26.6, build v2359, plus récent que celui des essais précédents) avant de
relancer. Les quatorze scénarios ont été passés trois fois de suite sur WebKit :

| Passage | Conditions | Résultat |
| --- | --- | --- |
| 1 | WebKit + Firefox en parallèle, 2 ouvriers | WebKit 13/14 — échec de « sans WebGL, les images prennent le relais » |
| 2 | WebKit seul, 1 ouvrier | 12/14 — mêmes deux scénarios : « sans WebGL » et « les salles filtrent, trient et cherchent » |
| 3 | WebKit seul, 2 ouvriers | **14/14** |

Les deux scénarios concernés ont ensuite été relancés seuls, trois fois : **3/3 à chaque fois**.
Firefox : **13 réussites, 1 ignoré** (la perte de contexte graphique ne se pilote pas sous Firefox).

Lecture honnête : ce n'est pas un passage propre. Les deux scénarios sont instables sur WebKit
sur cette machine à deux cœurs sans carte graphique, où le rendu passe par un pilote logiciel ;
ils tiennent seuls et tiennent aussi en suite complète une fois sur trois. Rien n'indique une
régression du code — les deux portent sur le décodage d'images et sur l'adresse, pas sur la
scène — mais **ces deux lignes ne sont pas déclarées PASS**. À rejouer sur une machine normale
avant la mise en production.
