# Qrcode code QR

Composant de code QR dessiné avec l'API canvas 2d (l'encodeur pur en JS maison `encodeQrcode` plus le récepteur canvas `drawQrcodeToCanvas` de share core, identique sur le web et les mini-programmes), sans dépendance tierce. Sert au partage de liens, à l'affichage de justificatifs, aux étiquettes d'actifs, etc.

> **Différences de plateforme (enregistrées)** : ce port utilise la **forme canvas 2d** — les modèles de mini-programmes ne peuvent pas rendre de SVG (les styles SVG de share qrcode ciblent le port web), ce port consomme donc les mêmes fonctions pures de share core pour l'encodage et le dessin via `<canvas type="2d">` ; l'encodage (mode octet UTF-8, correction d'erreurs Reed-Solomon, sélection du masque, support complet des versions 1-40) réutilise share core ; le port se contente de récupérer le contexte du canvas et de planifier les redraws. Une `value` vide ou un texte dépassant la capacité dégrade vers un état vide (canvas effacé plus un avertissement en console ; la couche vue ne lève jamais d'exception). Le composant est sans événement, sans slot et entièrement contrôlé.

## Utilisation de base

```vue
<template>
  <lh-qrcode value="https://www.lhgb.top" />
</template>
```

## Taille et niveau de correction d'erreur

`size` est la longueur du côté du canvas (px, 120 par défaut) ; `level` est le niveau de correction d'erreur — plus le niveau est élevé, plus la capacité de correction et le taux de récupération des dommages sont importants :

```vue
<lh-qrcode value="lh-ui" :size="80" />
<lh-qrcode value="lh-ui" :size="160" level="H" />
```

## Version et zone de silence

`version` va de 1 à 40 (0 = choisir automatiquement la plus petite version suffisante) ; `margin` est la zone de silence en modules (4 par défaut, le minimum de la spécification) :

```vue
<lh-qrcode value="lh-ui" :version="5" />
<lh-qrcode value="lh-ui" :margin="1" />
<lh-qrcode value="lh-ui" :version="2" :margin="0" />
```

## Couleurs personnalisées

`color` est la couleur d'avant-plan des modules et `bgColor` la couleur de fond (couleurs de repli des tokens si elles sont omises ; le canvas ne peut pas consommer les chaînes `var(--lh-*)`) :

```vue
<lh-qrcode value="https://www.lhgb.top" color="#B87800" bg-color="#F5F3EE" />
<lh-qrcode value="https://www.lhgb.top" color="#FFFFFF" bg-color="#2B4C7C" />
```

## Texte chinois et texte long

L'encodage utilise le mode octet UTF-8 et prend en charge le chinois ; lorsque le contenu dépasse la capacité (1273 octets au maximum en v40-H), le composant se protège par try/catch et dégrade vers un état vide :

```vue
<lh-qrcode value=" lh-ui · 琉璃瓦组件库 " />
```

## Props

| Prop | Description | Type | Par défaut |
| --- | --- | --- | --- |
| value | Texte à encoder (UTF-8, prend en charge le chinois ; la chaîne vide est l'état vide) | `string` | `''` |
| level | Niveau de correction d'erreur | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` |
| version | Version 1-40 (0 = la plus petite version suffisante est choisie automatiquement) | `number` | `0` |
| margin | Zone de silence en modules (minimum de la spécification 4) | `number` | `4` |
| color | Couleur d'avant-plan (couleur des modules) | `string` | replis de la couleur de texte |
| bgColor | Couleur de fond | `string` | replis de la couleur de fond |
| size | Taille en px (largeur et hauteur du canvas) | `number` | `120` |
| customClass | Classe personnalisée (transmise au nœud racine) | `string` | — |
| sx | props de mise en page rapide sx | `LhSxProps` | — |

## Accessibilité

Le nœud racine porte la sémantique `role="img"` et `aria-label` prend par défaut le texte encodé (avec un nom générique de repli lorsqu'il est vide), afin que les lecteurs d'écran puissent annoncer le contenu directement.
