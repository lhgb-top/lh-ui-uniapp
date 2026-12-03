# Chart Graphiques

Cinq types de graphiques (bar barres / line lignes / area aires / pie camembert / donut anneau).
La géométrie, les échelles, la détection d'impact et le formatage consomment
`@lh-ui/share/core/chart` ; le canevas utilise `<canvas type="2d">` (les chaînes path
de la géométrie sont consommées via Path2D, même source que le SVG web), et les
couleurs du thème sont résolues depuis les tokens `--lh-chart-*` via une vue sonde
cachée (suivant automatiquement les thèmes clair / sombre).

## Utilisation de base

```vue
<template>
  <lh-chart :data="data" type="line" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['Janv.', 'Févr.', 'Mars', 'Avr.'],
  series: [{ name: 'Lavis', data: [12, 28, 22, 40] }],
})
</script>
```

## Camembert / anneau

Pour pie, la légende et l'impact sont des **parts** (labels) ; bar/line/area utilisent des séries.

```vue
<template>
  <lh-chart :data="data" type="pie" />
  <lh-chart :data="data" type="donut" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['Lavis', 'Danqing', 'Gongbi', 'Xieyi'],
  series: [{ name: 'Proportion', data: [45, 25, 18, 12] }],
})
</script>
```

## Barres (valeurs négatives et empilement)

```vue
<template>
  <lh-chart :data="data" type="bar" />
  <lh-chart :data="data" type="bar" stack />
</template>
```

## Bascule de légende et info-bulle tactile

Cliquez un élément de légende pour masquer une série / part ; touchez le canevas
pour afficher une info-bulle, et le relâchement déclenche l'événement `select`
(detail : `label` / `seriesName` / `value` / `x` / `y`).

```vue
<template>
  <lh-chart :data="data" type="line" @select="onSelect" />
</template>
```

## Props

| Propriété | Description | Type | Défaut |
| --- | --- | --- | --- |
| type | Type de graphique | `'bar' \| 'line' \| 'area' \| 'pie' \| 'donut'` | `'line'` |
| data | Données (labels + series) | `LhChartData` | `{ series: [] }` |
| height | Hauteur du canevas px (largeur 100 % du conteneur) | `number` | `320` |
| animated | Animation d'entrée | `boolean` | `true` |
| showLegend | Afficher la légende (bascule au clic) | `boolean` | `true` |
| showTooltip | Info-bulle tactile | `boolean` | `true` |
| smooth | Lissage des lignes (line / area) | `boolean` | `false` |
| stack | Forme empilée (bar / area) | `boolean` | `false` |
| innerRadius | Ratio du rayon intérieur de pie (donut 0.6 par défaut) | `number` | `0` |
| emptyText | Texte d'état vide | `string` | pack de langue `chart.empty` |
| customClass | Classe personnalisée (nœud racine) | `string` | — |
| sx | Propriétés de mise en page rapide | — | — |

## Events

| Événement | Description | Payload |
| --- | --- | --- |
| select | Impact tactile sur un point de données (déclenché au relâchement) | `(detail: { label, seriesName, value, x, y })` |

## Accessibilité

- Élément racine `aria-role="img"` + nom accessible (pack de langue `chart.ariaLabel`)
- Le texte d'état vide est accessible ; la légende est des vues cliquables avec des
  classes modificatrices d'état masqué

## Dégradations locales

- Le token d'angles arrondis des barres `--lh-chart-bar-radius` n'est pas dessiné en v1
  (support roundRect non vérifié) ; les barres sont rendues à angles droits
- En cas d'échec de la sonde de thème, la palette intégrée (`LH_CHART_FALLBACK_COLORS`),
  dérivée des mêmes tokens, est utilisée
