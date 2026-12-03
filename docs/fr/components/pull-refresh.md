# PullRefresh

Tirer pour rafraîchir : machine d'états du geste pulling → loosing → loading →
success. Le calcul de distance et la machine d'états sont entièrement consommés
depuis `@lh-ui/share/core/pull-refresh`. Le porteur du défilement est un
scroll-view auto-rendu (`refresher-enabled` et propriétés associées ; aucun
geste manuel sur cette plateforme).

> **Différences de plateforme (enregistrées)** : uniapp/wxapp mappent les
> événements refresher du scroll-view ; alipay n'a pas de refresher et dégrade
> vers `onPullDownRefresh` au niveau page (enregistré comme usage niveau page) ;
> le web utilise des gestes tactiles.

## Utilisation de base

```vue
<template>
  <lh-pull-refresh v-model="refreshing" :head-height="50" @refresh="onRefresh">
    <view v-for="item in items" :key="item">Élément {{ item }}</view>
  </lh-pull-refresh>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const refreshing = ref(false)
const items = ref<number[]>([1, 2, 3])

function onRefresh() {
  setTimeout(() => {
    items.value = [1, 2, 3].map((i) => i + 3)
    refreshing.value = false
  }, 800)
}
</script>
```

## En-tête personnalisé

Le slot nommé `head` remplace l'indicateur texte par défaut (paramètre de portée `{ state }`) :

```vue
<lh-pull-refresh v-model="refreshing">
  <template #head="{ state }">
    <text v-if="state === 'loading'">Chargement…</text>
    <text v-else>Tirez pour rafraîchir</text>
  </template>
  <view>Contenu</view>
</lh-pull-refresh>
```

## Désactivé

```vue
<lh-pull-refresh :model-value="false" disabled />
```

## Props

| Nom | Description | Type | Par défaut |
| --- | --- | --- | --- |
| modelValue | En cours d'actualisation (contrôlé, v-model) | `boolean` | `false` |
| headHeight | Hauteur d'en-tête / seuil de déclenchement px (mappe refresher-threshold) | `number` | `50` |
| pullingText | Indicateur de tirage (par défaut locale pullRefresh.pulling) | `string` | — |
| loosingText | Indicateur de relâchement (par défaut locale pullRefresh.loosing) | `string` | — |
| loadingText | Indicateur de chargement (par défaut locale pullRefresh.loading) | `string` | — |
| successText | Indicateur de succès (par défaut locale pullRefresh.success) | `string` | — |
| disabled | Désactiver (refresher-enabled=false) | `boolean` | `false` |
| customClass | Classe personnalisée (transmise au nœud racine) | `string` | — |
| sx | Props de mise en page rapides | `LhSxProps` | — |

## Events

| Événement | Description | Charge utile |
| --- | --- | --- |
| update:modelValue | Changement d'état d'actualisation (écriture, chemin v-model) | `value: boolean` |
| refresh | Déclenché en haut : définir modelValue=false après la requête | — |

## Slots

| Nom | Description |
| --- | --- |
| default | Contenu de la page |
| head | En-tête personnalisé (paramètre de portée `{ state }`) |

## Accessibilité

Le nœud racine reflète le chargement via `aria-busy`.
