# Watermark

Filigrane : une couche de carreaux sur le contenu protégé (pointer-events: none, non sélectionnable). Modes texte et image.

> **Différences de plateforme (enregistrées)** : ce port adopte un carrelage en grille CSS uniforme (pas de canvas tile, ni H5 ni mini-program) ; la disposition des cellules provient de la fonction pure layoutWatermarkCells de share core.

## Utilisation de base

```vue
<template>
  <lh-watermark content="lh-ui 家族" :font-size="16" :gap-x="120">
    <view class="content">
      <text>受保护的内容</text>
    </view>
  </lh-watermark>
</template>
```

## Filigrane d'image et plein écran

image est prioritaire sur content ; fullscreen couvre le viewport (fixed) :

```vue
<lh-watermark image="/logo.png" :opacity="0.2" fullscreen />
```

## Propriété

| Propriété | Description | Type | Par défaut |
| --- | --- | --- | --- |
| content | string | `string` | — |
| image | string | `string` | — |
| opacity | number | `number` | `0.15` |
| rotate | number | `number` | `-22` |
| gapX | number | `number` | `100` |
| gapY | number | `number` | — |
| fontSize | number | `number` | `14` |
| fontColor | string | `string` | — |
| zIndex | number | `number` | `100` |
| fullscreen | boolean | `boolean` | `false` |
| disabled | boolean | `boolean` | `false` |
| customClass | string | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## Slot

| Slot |
| --- |
| default |
