# Ellipsis

Troncature de texte : line-clamp CSS multiligne d'abord (lignes définies par la variable CSS --lh-ellipsis-rows) ; position="middle" utilise la troncature JS (truncateMiddle, uniforme entre ports). Sert aux scénarios déplier/replier, troncature centrale et action personnalisée.

> **Différences de plateforme (enregistrées)** : aucune spécialisation sur ce port — end utilise -webkit-line-clamp (pris en charge par chaque moteur CSS), middle utilise la troncature JS truncateMiddle du share core ; toute la logique réutilise les fonctions pures du share core.

## Utilisation de base

```vue
<template>
  <lh-ellipsis :content="longText" />
  <lh-ellipsis :content="longText" :rows="2" />
  <lh-ellipsis :content="longText" position="middle" />
</template>

<script setup lang="ts">
  const longText = 'lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发，文档站十站齐备'
</script>
```

## Expansion contrôlée

Passer expanded rend l'état contrôlé (v-model:expanded) ; change se déclenche à chaque clic d'action :

```vue
<lh-ellipsis :content="longText" :rows="2" expandable v-model:expanded="open" />
```

## Props

| Propriété | Description | Type | Par défaut |
| --- | --- | --- | --- |
| content | Contenu du texte | `string` | — |
| rows | Lignes visibles une fois replié (>= 1 ; les valeurs invalides tombent à 1) | `number` | `1` |
| expandable | Affiche l'action déplier / replier | `boolean` | `false` |
| expanded | État d'expansion (contrôlé ; interne si omis) | `boolean` | — |
| actionText | Libellé de l'action (i18n ellipsis.expand / collapse par défaut) | `string` | — |
| position | Position de troncature : end utilise line-clamp CSS ; middle utilise la troncature JS sur une ligne | `'end' \| 'middle'` | `'end'` |
| ellipsisLabel | Étiquette d'accessibilité (résumé de 40 caractères par défaut) | `string` | — |
| customClass | Classe personnalisée (transmise à la racine) | `string` | — |
| sx | props de mise en page rapide sx | `LhSxProps` | — |

## Events

| Événement | Description | Callback |
| --- | --- | --- |
| update:expanded | Écriture de l'état d'expansion (v-model:expanded) | `expanded: boolean` |
| change | Changement de l'état d'expansion | `expanded: boolean` |
| clickAction | Clic sur l'action (déclenché avec change) | — |

## Accessibilité

- L'action est un nœud focalisable indépendant (role="button") ; aria-expanded se synchronise avec l'état d'expansion ; l'aria-label de la racine est par défaut un résumé de 40 caractères du contenu.
