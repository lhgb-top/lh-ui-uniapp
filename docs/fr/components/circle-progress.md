# CircleProgress

Composant de progression circulaire : le cercle de fond et l’arc de progression sont dessinés avec l’API canvas 2d (drawCircleTrack / drawCircleArc, unifiée dans share core, identique sur web et mini-programmes), tandis que le texte est une vue en position absolue superposée au canevas. Sert pour la progression des tâches, les ratios de chargement, les ratios de score et scénarios similaires.

> **Différences de plateforme (enregistrées)** : ce port utilise la **forme canvas 2d** — les templates de mini-programme ne gèrent pas le SVG (les styles SVG de share circle-progress ciblent le port web), ce port consomme donc les mêmes fonctions pures de dessin de share core via `<canvas type="2d">` ; la géométrie (rayon / angle de balayage / conversion antihoraire), la normalisation des couleurs et le formatage du texte réutilisent share core ; le port se contente de récupérer le contexte du canevas et de planifier les redessins. Le composant n’a aucun événement et est entièrement contrôlé.

## Utilisation de base

```vue
<template>
  <lh-circle-progress :model-value="40" />
  <lh-circle-progress :model-value="70" :size="140" :stroke-width="12" />
</template>
```

## Couleurs personnalisées et dégradés

`color` accepte une chaîne de couleur unique ou un tableau de couleurs ; un tableau de **2 entrées ou plus** devient un dégradé linéaire dont les extrémités suivent l’ordre du tableau. Quand `trackColor` est omise, la couleur de repli du token de piste est utilisée :

```vue
<lh-circle-progress :model-value="70" color="#B87800" track-color="#F0EBE2" />
<lh-circle-progress :model-value="80" :color="['#2B4C7C', '#C4A35A']" />
<lh-circle-progress :model-value="80" :color="['#5B8C5A', '#C4A35A', '#B23A3A']" />
```

## Sens antihoraire et angle de départ

`clockwise` vaut `true` par défaut (horaire) ; `startAngle` compte la position 12 heures comme 0 degré, positive dans le sens horaire :

```vue
<lh-circle-progress :model-value="55" :clockwise="false" />
<lh-circle-progress :model-value="55" :start-angle="90" />
<lh-circle-progress :model-value="55" :start-angle="135" :clockwise="false" />
```

## Texte personnalisé

Le texte par défaut est le pourcentage arrondi ; `format` remplace le formatage, le slot par défaut remplace tout le texte, et `showText=false` masque le texte (la racine reçoit le modificateur `lh-circle-progress--no-text`) :

```vue
<lh-circle-progress :model-value="42" :format="(v: number) => `${v} pts`" />
<lh-circle-progress :model-value="100">Terminé</lh-circle-progress>
<lh-circle-progress :model-value="30" :show-text="false" />
```

## Props

| Prop | Description | Type | Valeur par défaut |
| --- | --- | --- | --- |
| modelValue | Pourcentage de progression 0-100 (contrôlé, borné hors plage) | `number` | `0` |
| size | Taille de l’anneau en px (diamètre, largeur et hauteur du canevas) | `number` | `120` |
| strokeWidth | Largeur du trait en px | `number` | `6` |
| color | Couleur de progression : couleur unique ou tableau de dégradé (>=2 entrées forment les extrémités du dégradé linéaire) | `string | string[]` | couleur de thème par défaut |
| trackColor | Couleur de la piste (repli sur la couleur de repli du token) | `string` | couleur désactivée par défaut |
| clockwise | Horaire (false dessine en sens antihoraire) | `boolean` | `true` |
| startAngle | Angle de départ en degrés (0 = 12 heures, positif horaire) | `number` | `0` |
| showText | Afficher le texte de pourcentage par défaut | `boolean` | `true` |
| format | Formateur du texte (pourcentage arrondi par défaut) | `(v: number) => string` | — |
| linecap | Forme des extrémités du trait | `'butt' | 'round' | 'square'` | `'round'` |
| label | Libellé d’accessibilité | `string` | — |
| customClass | Classe personnalisée (transmise à la racine) | `string` | — |
| sx | Props de mise en page rapide sx | `LhSxProps` | — |

## Accessibilité

La racine porte `role="progressbar"` avec la sémantique d’intervalle `aria-valuemin/max/now` ; `label` fournit le nom accessible (par ex. « Progression du téléversement »), et `modelValue` est borné à 0-100 avant annonce.
