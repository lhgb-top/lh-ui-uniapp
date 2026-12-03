# Signature Signature

Composant de signature : capture de l'écriture manuscrite sous forme canvas 2d (identique sur le web et les mini-programmes). Le lissage du trait (interpolation de Bézier quadratique), les instantanés d'annulation, la gomme et l'export dataURL réutilisent toutes les fonctions pures de `@lh-ui/share/core/signature` ; le port se contente de récupérer le contexte du canvas et de normaliser l'entrée tactile. Sert aux signatures de formulaires, aux confirmations manuscrites et aux annotations dessinées.

> **Différences de plateforme (enregistrées)** : ce port utilise la **forme canvas 2d** — les événements tactiles sont unifiés en touch (touchstart/touchmove/touchend aussi bien en H5 que dans les mini-programmes, coordonnées prises dans `touches[0]`), normalisés avec `toSignaturePoint` par rapport à la position du canvas puis transmis à `drawSmoothSegment` de share core pour un dessin lissé incrémental ; l'annulation s'appuie sur les instantanés `pushStroke` / `undoStroke` plus un repeint complet via `redrawSnapshot`. Le contexte du canvas est récupéré via `@/adapter/canvas` (même modèle que lh-qrcode / lh-chart) ; la mise à l'échelle dpr est gérée par la couche d'adaptation.

## Utilisation de base

```vue
<template>
  <lh-signature :height="200" />
</template>
```

## Couleur et épaisseur du trait

`penColor` définit la couleur du trait et `lineWidth` son épaisseur (3 par défaut). Quand `penColor` est omis, la couleur littérale de repli du jeton est utilisée (canvas ne peut pas consommer les chaînes `var(--lh-*)`) :

```vue
<lh-signature pen-color="#B87800" :line-width="5" />
```

## Couleur de fond et ligne de repère

`backgroundColor` définit la couleur de fond du canvas (transparente si omise) ; `guideline` active la ligne de base en pointillés (vers les deux tiers inférieurs du canvas, indiquant la zone de référence) :

```vue
<lh-signature background-color="#F5F3EE" guideline />
```

## Gomme

`eraser` active le mode gomme : les traits effacent les chemins existants avec la composition `destination-out`, et les marqueurs d'effacement sont enregistrés par trait dans la pile d'annulation afin d'appliquer une seconde passe lors du repeint :

```vue
<lh-signature eraser />
```

## Méthodes impératives (via ref)

```vue
<template>
  <lh-signature ref="sigRef" />
  <button @click="sigRef?.clear()">Effacer</button>
  <button @click="sigRef?.undo()">Annuler</button>
  <button @click="onExport">Exporter</button>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { LhSignatureExposed } from '@lh-ui/uniapp'

const sigRef = ref<LhSignatureExposed | null>(null)

function onExport() {
  const dataUrl = sigRef.value?.toDataURL('image/png') ?? ''
  // télécharger / prévisualiser dataUrl
}
</script>
```

## Événements

| Événement | Description | Arguments |
| --- | --- | --- |
| start | Pose du trait | `(point: LhSignaturePoint)` |
| signing | Déplacement du trait (chaque point tactile) | `(point: LhSignaturePoint)` |
| end | Relèvement (trait terminé) | — |

`LhSignaturePoint` vaut `{ x: number, y: number, t?: number }` ; les coordonnées sont
relatives au coin supérieur gauche du canvas (pixels logiques CSS).

## Props

| Prop | Description | Type | Par défaut |
| --- | --- | --- | --- |
| penColor | Couleur du trait | `string` | repli de la couleur de texte |
| lineWidth | Épaisseur du trait | `number` | `3` |
| backgroundColor | Couleur de fond du canvas | `string` | — (transparent) |
| disabled | Désactiver le dessin | `boolean` | `false` |
| guideline | Ligne de repère (ligne de base pointillée) | `boolean` | `false` |
| height | Hauteur du canvas en px | `number` | `200` |
| eraser | Mode gomme | `boolean` | `false` |
| customClass | Classe personnalisée (transmise au nœud racine) | `string` | — |
| sx | props de mise en page rapide sx | `LhSxProps` | — |

## Méthodes (defineExpose)

| Méthode | Description | Arguments |
| --- | --- | --- |
| toDataURL | Exporter le canvas en dataURL | `(type?: string, quality?: number)` |
| clear | Effacer le canvas | — |
| undo | Annuler le dernier trait | — |
| isEmpty | Si le canvas est vide | — → `boolean` |

## Accessibilité

Le nœud racine porte la sémantique `role="region"` et un `aria-label` (« Canevas de signature » par défaut, « Canevas de signature (désactivé) » lorsque désactivé), ainsi que `aria-disabled`.
