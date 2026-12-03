# FloatingPanel Panneau flottant

Composant de panneau flottant : un panneau fixe en bas de page, glissé par son en-tête et aimanté à l'ancre la plus proche au relâchement. Toute la géométrie des ancres (conversion des pourcentages, ancre la plus proche, décision d'aimantation, limite du glissement) consomme les fonctions pures de `@lh-ui/share/core/floating-panel` ; la hauteur du viewport provient de `@/adapter/platform` (innerHeight en H5, windowHeight dans les mini-programmes), sans aucune API uni dans la couche du composant. Sert au filtrage, à l'hébergement de détails et aux actions inférieures.

> **Différences de plateforme (enregistrées)** : la hauteur du viewport est lue via l'adaptateur de plateforme (`getLhWindowInfo` : `window.innerHeight` en H5, `uni.getWindowInfo().windowHeight` dans les mini-programmes) ; le glissement est unifié en événements touch (identique en H5 et MP, coordonnées via `touches[0].clientY`) ; le positionnement fixed vit sur le nœud racine (la sortie purifiée de share styles/floating-panel), la hauteur est portée par un style inline, et le modificateur `--dragging` coupe la transition pendant le glissement pour suivre le doigt.

## Utilisation de base

Les ancres par défaut sont `[60, '40%']` (60px et 40 % de la hauteur du viewport) :

```vue
<template>
  <lh-floating-panel>
    <view>Contenu du panneau</view>
  </lh-floating-panel>
</template>
```

## Ancres personnalisées

`anchors` est un tableau de hauteurs : un nombre représente des px, une chaîne comme `'40%'` un pourcentage de la hauteur du viewport ; au relâchement, le panneau s'aimante à l'ancre la plus proche :

```vue
<lh-floating-panel :anchors="[120, 320, 560]" @change="onChange" />
```

## Marche contrôlée (v-model)

Passer `modelValue` rend le panneau contrôlé : faire avancer la marche depuis l'extérieur synchronise la hauteur du panneau, et relâcher un glissement émet `update:modelValue` / `change` :

```vue
<lh-floating-panel v-model="index" :anchors="[80, 400]" />
```

## Glissement par l'en-tête uniquement

Quando `contentDraggable` (true par défaut) vaut false, seule la zone de la poignée de l'en-tête réagit au glissement et la zone de contenu (par exemple une liste défilante) ne prend plus le geste en charge :

```vue
<lh-floating-panel :content-draggable="false" :anchors="[100, 300]">
  <scroll-view scroll-y>Contenu long défilant</scroll-view>
</lh-floating-panel>
```

## Désactivé et zone de sécurité

```vue
<lh-floating-panel disabled :anchors="[100, 300]" />
<lh-floating-panel :safe-area-inset-bottom="false" :anchors="[100, 300]" />
```

## En-tête personnalisé

Le slot `header` remplace la poignée par défaut (le contenu du slot reste la zone de glissement) :

```vue
<lh-floating-panel :anchors="[100, 300]">
  <template #header>
    <view>En-tête personnalisé</view>
  </template>
</lh-floating-panel>
```

## Props

| Prop | Description | Type | Par défaut |
| --- | --- | --- | --- |
| anchors | Tableau des hauteurs d'aimantation (nombres px ou chaînes 'pourcentage') | `(number | string)[]` | `[60, '40%']` |
| modelValue | Indice de la marche d'aimantation courante (contrôlé) | `number` | — |
| contentDraggable | Zone de contenu glissable | `boolean` | `true` |
| safeAreaInsetBottom | Marges de la zone de sécurité inférieure | `boolean` | `true` |
| disabled | Désactiver le glissement | `boolean` | `false` |
| customClass | Classe personnalisée (transmise au nœud racine) | `string` | — |
| sx | props de mise en page rapide sx | `LhSxProps` | — |

## Événements

| Événement | Description | Arguments |
| --- | --- | --- |
| update:modelValue | Changement de marche (synchronisation contrôlée) | `(index: number)` |
| change | Changement de marche après aimantation au relâchement | `(index: number)` |
| heightChange | Changement de hauteur du panneau (suivi du glissement + aimantation) | `(height: number)` |

## Slots

| Slot | Description |
| --- | --- |
| header | Zone de glissement de l'en-tête (rend la poignée `__handle` par défaut) |
| default | Contenu du panneau |

## Accessibilité

Le nœud racine porte la sémantique `role="region"` ; `aria-label` est produit par `getFloatingPanelAria` de share core (« Panneau flottant marche i / N » par défaut), et `aria-disabled` est posé lorsque le panneau est désactivé.
