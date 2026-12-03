# Search

Zone de recherche : une coquille sémantique de recherche au-dessus d'input
(forme + touche d'envoi + annulation). Le déclencheur anti-rebond (plusieurs
saisies dans la fenêtre fusionnent en un seul `update:modelValue`), les noms
de classe et la visibilité du bouton d'effacement sont de la logique pure
consommée depuis `@lh-ui/share/core/search` ; la saisie est un input natif
(`confirm-type="search"`, `@confirm` mappé à l'événement `search`).

> **Différence de plateforme (enregistrée)**: la touche d'envoi est gérée par
> l'input natif via `confirm-type="search"` + `@confirm` (le web utilise
> Entrée) ; le bouton d'effacement est également masqué dans les états en
> lecture seule / désactivé (dérivation des mêmes fonctions pures).

## Utilisation de base

```vue
<template>
  <lh-search
    v-model="value"
    placeholder="Saisissez un mot-clé"
    aria-label="Rechercher des produits"
    @search="onSearch"
    @clear="onClear"
  />
  <text>Actuel : {{ value || '(vide)' }}｜{{ times }} envois</text>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref('')
const times = ref(0)

function onSearch(v: string) {
  times.value += 1
}
function onClear() {
  value.value = ''
}
</script>
```

## Forme carrée et bouton annuler

```vue
<lh-search v-model="value" shape="square" cancel-text="Annuler" @cancel="onCancel" />
```

Le bouton annuler n'est rendu que lorsque `cancelText` est une chaîne non vide
(le clic émet l'événement `cancel`).

## Désactivé et en lecture seule

```vue
<lh-search model-value="fixe" disabled />
<lh-search model-value="lecture seule" readonly />
```

## Props

| Nom | Description | Type | Par défaut |
| --- | --- | --- | --- |
| modelValue | Mot-clé de recherche (contrôlé, v-model) | `string` | `''` |
| placeholder | Texte du placeholder | `string` | `''` |
| shape | Forme | `"round" \| "square"` | `'round'` |
| clearable | Afficher le bouton d'effacement quand il y a une valeur | `boolean` | `true` |
| disabled | Désactivé | `boolean` | `false` |
| readonly | Lecture seule (focalisable mais non éditable) | `boolean` | `false` |
| maxLength | Longueur maximale de saisie | `number` | — |
| cancelText | Texte du bouton annuler (non rendu si vide) | `string` | — |
| ariaLabel | Nom accessible (rechute sur placeholder / valeur) | `string` | — |
| customClass | Classe personnalisée (transmise au nœud racine) | `string` | — |
| sx | Props de mise en page rapides | `LhSxProps` | — |

## Events

| Événement | Description | Charge utile |
| --- | --- | --- |
| update:modelValue | Changement de mot-clé (anti-rebond ; chemin d'écriture v-model) | `value: string` |
| search | Envoi de la recherche (input natif confirm-type=search) | `value: string` |
| cancel | Clic sur le bouton annuler | — |
| clear | Clic sur le bouton d'effacement (écrit une chaîne vide) | — |
| focus | Focus | — |
| blur | Flou (expulse la valeur anti-rebond en attente) | — |

## Accessibilité

Le `aria-label` racine suit la priorité `ariaLabel > placeholder > valeur` ; le
bouton d'effacement porte son propre `aria-label="清除"`.
