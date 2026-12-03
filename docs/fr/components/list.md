# List

Liste à défilement infini : la machine à états (idle → loading → finished /
error, error affiché en priorité) et les classes / aria proviennent entièrement
de `@lh-ui/share/core/list` ; la détection de bas de page est portée par un
`scroll-view` auto-rendu (scroll-y + lower-threshold), le spinner étant réutilisé
pour le chargement.

> **Différence de plateforme (consignée) :** le conteneur de défilement de cette
> extrémité est un scroll-view auto-rendu (les extrémités web observent l'ancêtre
> défilable le plus proche) ; la prop `height` définit la hauteur du conteneur.
> Pour un défilement au niveau de la page, pilotez l'état avec le `onReachBottom`
> de la page (le composant fonctionne en mode contrôlé). Le comptage du contenu
> étant indisponible (le runtime MP ne peut pas énumérer les enfants du slot par
> défaut), l'état vide `emptyText` ne s'affiche pas automatiquement ici
> (utilisez finished + votre propre lh-empty si besoin).

## Utilisation de base

```vue
<template>
  <lh-list
    :loading="loading"
    :finished="finished"
    :error="error"
    :height="260"
    empty-text="Aucune commande"
    @load="onLoad"
    @update:error="error = $event"
  >
    <view v-for="item in items" :key="item" class="item">Commande {{ item }}</view>
  </lh-list>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ref<number[]>([])
const loading = ref(false)
const finished = ref(false)
const error = ref(false)

function onLoad() {
  loading.value = true
  setTimeout(() => {
    for (let i = 0; i < 8; i += 1) items.value.push(items.value.length + 1)
    loading.value = false
    if (items.value.length >= 20) finished.value = true
  }, 600)
}
</script>
```

## Props

| Prop | Description | Type | Défaut |
| --- | --- | --- | --- |
| loading | Chargement (true avant récupération, false après) | `boolean` | `false` |
| finished | Plus rien (le pied affiche le texte du pack de langue ou le slot finished) | `boolean` | `false` |
| error | Échec du chargement (le pied affiche l'entrée de réessai) | `boolean` | `false` |
| offset | Seuil de bas de page px (lower-threshold du scroll-view) | `number` | `100` |
| immediateCheck | Au montage, vérifie si le contenu remplit l'écran (déclenche load sinon) | `boolean` | `true` |
| height | Hauteur du conteneur de défilement (contrainte par le parent si omise) | `number \| string` | — |
| emptyText | Texte vide (non rendu automatiquement ici, voir différence de plateforme) | `string` | — |
| ariaLabel | Nom accessible | `string` | — |
| customClass | Classe personnalisée (nœud racine) | `string` | — |
| sx | Propriétés de mise en page abrégées | — | — |

## Événements

| Événement | Description | Paramètres |
| --- | --- | --- |
| load | Bas de page atteint (ajustez loading / finished après récupération) | — |
| update:error | Réécriture du clic de réessai (efface l'error contrôlé) | `(value: boolean)` |

## Slots

| Nom | Description |
| --- | --- |
| default | Contenu de la liste |
| loading | Indicateur de chargement (spinner par défaut) |
| finished | Texte « Aucun autre élément » (clé de langue `list.finished` par défaut) |
| error | Zone d'erreur (entrée « Échec du chargement, appuyez pour réessayer ») |
| empty | État vide (rend emptyText par défaut) |

## Accessibilité

- Nœud racine avec `aria-busy` reflétant le chargement ; nom accessible depuis `ariaLabel`
