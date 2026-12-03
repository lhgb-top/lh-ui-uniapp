# Highlight

Surlignage de mots-clés : le contenu est découpé en texte brut et segments correspondants selon les mots-clés (splitByKeywords : normalisation de la casse, correspondance la plus longue, parcours sans chevauchement) ; les segments correspondants sont rendus en lh-highlight__mark. Sert aux résumés de résultats de recherche, à l’annotation de mots-clés dans les journaux, etc.

> **Différences de plateforme (enregistrées)** : aucune spécialisation sur ce port — le découpage, le calcul des correspondances et l’étiquette d’accessibilité réutilisent les fonctions pures du share core ; la vue rend Segment[] sous forme de boucle de text (nœuds de texte inline d’uni-app), et le visuel du mark provient de la source de styles share.

## Usage de base

```vue
<template>
  <lh-highlight content="lh-ui 是一个跨端组件库家族" keywords="跨端" />
  <lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" />
</template>

```

## Plusieurs mots-clés et sensibilité à la casse

`keywords` accepte un tableau de chaînes ; lorsque plusieurs mots-clés correspondent à la même position, le plus long l’emporte. `caseSensitive` vaut `false` par défaut (correspondance normalisée, le texte correspondant est émis tel quel) :

```vue
<lh-highlight
  content="lh-ui 跨端组件库家族，双血脉架构，八仓齐发"
  :keywords="['lh-ui', '跨端组件库', '组件库']"
/>
<lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" case-sensitive />

```

## Troncature du contenu et styles de surlignage personnalisés

Quand `maxLength > 0`, le contenu est tronqué et suffixé par `…` avant le découpage (position de l’ellipse stable) ; `highlightClass` / `highlightStyle` sont transmis au mark correspondant :

```vue
<lh-highlight
  content="lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发"
  keywords="双血脉"
  :max-length="20"
/>
<lh-highlight
  content="自定义类名与内联样式"
  keywords="自定义"
  highlight-class="my-highlight"
  highlight-style="color: #B87800; text-decoration: underline;"
/>

```

## Props

| Prop | Description | Type | Par défaut |
| --- | --- | --- | --- |
| content | Contenu textuel (obligatoire) | `string` | — |
| keywords | Mots-clés (chaîne ou tableau ; les chaînes vides sont ignorées) | `string \| string[]` | — |
| caseSensitive | Sensible à la casse (false normalise la correspondance) | `boolean` | `false` |
| highlightClass | Classe supplémentaire du mark correspondant | `string` | — |
| highlightStyle | Chaîne de style inline pour le mark correspondant | `string` | — |
| maxLength | Longueur maximale (>0 tronque et ajoute `…` avant le découpage) | `number` | — |
| highlightLabel | Étiquette d’accessibilité (résumé de 40 caractères par défaut) | `string` | — |
| customClass | Classe personnalisée (transmise à la racine) | `string` | — |
| sx | Props de mise en page rapide sx | `LhSxProps` | — |

## Accessibilité

L’aria-label racine vaut par défaut un résumé de 40 caractères du contenu, personnalisable via highlightLabel ; lorsque rien ne correspond, la racine reçoit le modificateur lh-highlight--plain afin de distinguer l’état « aucune correspondance ».
