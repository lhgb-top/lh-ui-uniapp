# Countdown Compte à rebours

Compte à rebours en temps réel : piloté par des deltas d'horloge murale (aucune dérive
au retour d'arrière-plan), avec un mode d'affichage direct contrôlé et un mode autonome
non contrôlé, et des tokens de format `DD / HH / mm / ss / S`.

## Utilisation de base

```vue
<template>
  <lh-countdown :time="2 * 3600 * 1000" />
</template>
```

## Affichage direct contrôlé

Une fois `v-model` lié, le composant ne s'auto-pilote plus ; l'extérieur est responsable
de l'avancer.

```vue
<template>
  <lh-countdown v-model="controlled" @finish="onFinish" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const controlled = ref(65_000)
function onFinish() {
  // arrivé à zéro
}
</script>
```

## Props

| Propriété | Description | Type | Défaut |
| --- | --- | --- | --- |
| v-model / modelValue | Millisecondes restantes (affichage direct contrôlé) | `number` | — |
| time | Durée totale non contrôlée ms | `number` | — |
| format | Chaîne de format (tokens `DD/HH/mm/ss/S` ; sans DD, HH porte les heures totales) | `string` | `'HH:mm:ss'` |
| autoStart | Démarrage auto au montage en mode non contrôlé | `boolean` | `true` |
| millisecond | Actualisation par image (recommandé pour afficher les millisecondes) | `boolean` | `false` |
| disabled | Désactivé (grisé et pause du décompte) | `boolean` | `false` |
| ariaLabel | Nom accessible (repli sur le texte formaté) | `string` | — |
| customClass | Classe personnalisée (nœud racine) | `string` | — |
| sx | Propriétés de mise en page rapide | — | — |

## Events

| Événement | Description | Payload |
| --- | --- | --- |
| update:modelValue | Liaison bidirectionnelle contrôlée | `(value: number)` |
| change | Changement des millisecondes restantes | `(value: number)` |
| finish | Compte à rebours arrivé à zéro | — |

## Accessibilité

- Élément racine `role="timer"`, nom accessible depuis `ariaLabel` ou le texte formaté
