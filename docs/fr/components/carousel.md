# Carousel

Carrousel horizontal fondé sur le `swiper` natif (sans gestes écrits à la main),
avec lecture automatique, boucle et indicateur à points dessiné soi-même
(bottom dans le flux / overlay). Les calculs d'ordre des pages proviennent
entièrement de `@lh-ui/share/core/carousel`.

> **Différence de plateforme (consignée) :** le runtime du mini-programme ne peut
> pas énumérer les enfants du slot ; le contenu des pages passe donc toujours par
> **`items` piloté par les données + slot scopé `item`** (la forme web « slot par
> défaut à plusieurs enfants » ne s'applique pas ici) ; `showArrow` est une forme
> desktop web et n'est pas rendu sur cette extrémité.

## Utilisation de base

```vue
<template>
  <lh-carousel :items="banners" :height="140">
    <template #item="{ index, item }">
      <view class="page">{{ item }} ({{ index + 1 }})</view>
    </template>
  </lh-carousel>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const banners = ['Lavis', 'Couleur', 'Pinceau fin']
</script>
```

## Lecture automatique et sans boucle

```vue
<template>
  <lh-carousel :items="banners" :height="140" :autoplay="3000" :loop="false">
    <template #item="{ item }">
      <view class="page">{{ item }}</view>
    </template>
  </lh-carousel>
</template>
```

## v-model contrôlé

```vue
<template>
  <lh-carousel v-model="page" :items="banners" :height="140">
    <template #item="{ item }">
      <view class="page">{{ item }}</view>
    </template>
  </lh-carousel>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const page = ref(0)
</script>
```

## Props

| Prop | Description | Type | Défaut |
| --- | --- | --- | --- |
| v-model / modelValue | Index de page actuel (contrôlé ; non contrôlé si omis) | `number` | — |
| items | Source de données des pages (une par entrée, avec le slot item) | `unknown[]` | — |
| autoplay | Intervalle de lecture automatique ms (0 / omis = désactivé) | `number` | `0` |
| loop | Bouclage (mappé au circular du swiper) | `boolean` | `true` |
| indicator | Forme de l'indicateur | `"dots" \| "none"` | `'dots'` |
| indicatorPosition | Position de l'indicateur | `"bottom" \| "overlay"` | `'bottom'` |
| height | Hauteur px | `number` | `200` |
| showArrow | Flèches desktop web (non rendues ici, emplacement de contrat) | `boolean` | `false` |
| disabled | Désactivé (grisé et arrête la lecture automatique) | `boolean` | `false` |
| ariaLabel | Nom accessible (à défaut, annonce des pages) | `string` | — |
| customClass | Classe personnalisée (nœud racine) | `string` | — |
| sx | Propriétés de mise en page abrégées | — | — |

## Événements

| Événement | Description | Paramètres |
| --- | --- | --- |
| update:modelValue | Réécriture de page contrôlée | `(value: number)` |
| change | Changement de page (autoplay / doigt / current programmatique unifiés) | `(value: number)` |

## Slots

| Nom | Description |
| --- | --- |
| item | Slot scopé du contenu de page `{ index, item }` |

## Méthodes (ref)

| Méthode | Description |
| --- | --- |
| prev() / next() | Page précédente / suivante |
| goTo(index) | Aller à une page |

## Accessibilité

- Nœud racine `role="region"` + `aria-roledescription="carousel"` ; nom accessible
  depuis `ariaLabel` ou l'annonce des pages ; pages non courantes en `aria-hidden`
