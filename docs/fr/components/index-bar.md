# IndexBar

Barre d'index style contacts : index alphabétique latéral + groupes ancrés. L'activation scroll-spy (resolveActiveIndex) et la détection tactile (hitIndexBar) sont des fonctions pures consommées depuis @lh-ui/share/core/index-bar. Le porteur de défilement est un scroll-view auto-rendu (ancrage scroll-into-view + scroll-spy piloté par l’événement scroll).

> **Différences de plateforme (enregistrées)** : la mesure des ancêtres utilise le DOM synchrone sur H5 et createSelectorQuery sur MP (via l’adapter getLhRect) ; le positionnement est toujours scroll-into-view. Les trois ports web utilisent DOM scrollTo ; wxapp/alipay ont leur propre documentation.

## Utilisation de base

```vue
<template>
  <lh-index-bar :index-list="['A', 'B', 'C']" @select="onSelect">
    <lh-index-bar-group v-for="key in ['A', 'B', 'C']" :key="key" :index="key">
      <lh-index-bar-item v-for="name in groups[key]" :key="name">
        {{ name }}
      </lh-index-bar-item>
    </lh-index-bar-group>
  </lh-index-bar>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const current = ref('')
const groups: Record<string, string[]> = {
  A: ['阿白', '阿黄'],
  B: ['柏舟', '薄荷'],
  C: ['春日', '椿'],
}

function onSelect(index: string) {
  current.value = index
}
</script>
```

## En-tête collé et surbrillance

sticky enregistre l’intention d’épingler l’en-tête de groupe (le scroll-view local n’a pas de sémantique sticky, rendu via CSS sticky) ; sticky-offset-top réserve l’espace d’une barre de navigation et highlight-color survole la couleur active :

```vue
<lh-index-bar :index-list="['甲', '乙', '丙']" highlight-color="#c0392b">
  <lh-index-bar-group index="甲"><lh-index-bar-item>甲一</lh-index-bar-item></lh-index-bar-group>
  <lh-index-bar-group index="乙"><lh-index-bar-item>乙一</lh-index-bar-item></lh-index-bar-group>
  <lh-index-bar-group index="丙"><lh-index-bar-item>丙一</lh-index-bar-item></lh-index-bar-group>
</lh-index-bar>
```

## Propriété

| Propriété | Description | Type | Par défaut |
| --- | --- | --- | --- |
| indexList | Tableau des entrées (A-Z par défaut ; tableau vide masque la barre latérale) | `string[]` | A-Z |
| sticky | Épingler les en-têtes de groupe (enregistré : dégrade vers CSS sticky) | `boolean` | `true` |
| stickyOffsetTop | Décalage fixe px (réservation de barre de navigation) | `number` | `0` |
| highlightColor | Couleur active (par défaut le token indexBar.highlightColor) | `string` | — |
| customClass | Classe personnalisée (transmise au nœud racine) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## Événement

| Événement | Description |
| --- | --- |
| select | Clic / tactile sur une entrée latérale `index: string` |

## Slot

| Slot | Description |
| --- | --- |
| default | Contenu de groupe (lh-index-bar-group / lh-index-bar-item) |
| item | Rendu personnalisé de l’entrée `{ index }` |

## LhIndexBarGroup Propriété

| Propriété | Description | Type | Par défaut |
| --- | --- | --- | --- |
| index | Clé de groupe (obligatoire, alignée avec indexList) | `string` | — |
| customClass | Classe personnalisée (transmise au nœud racine) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## LhIndexBarItem Propriété

| Propriété | Description | Type | Par défaut |
| --- | --- | --- | --- |
| disabled | Désactivé (contraste réduit) | `boolean` | `false` |
| customClass | Classe personnalisée (transmise au nœud racine) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## Accessibilité

- Le nœud racine porte role="navigation" + aria-label="Barre d'index".
