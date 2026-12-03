# ImagePreview aperçu des images

Composant d'aperçu d'images : **coque fine sur API native** — les trois ports
mini-programmes et H5 passent tous par `uni.previewImage` (le zoom à deux doigts
et le balayage sont offerts par la page d'aperçu native). Le composant ne rend
aucune superposition ; il ne rend que le default slot comme conteneur du
déclencheur, tandis que `open(index)` / `close()` sont les interrupteurs
impératifs. La surface d'API reste isomorphe à la forme auto-dessinée de plus.
Sert l'agrandissement des images de détail produit, le parcours d'album, etc.

> **Différences de plateforme (enregistrées)** : ce port est une **coque fine
> uni.previewImage**. Dans plus, l'aperçu est une couche Viewer auto-dessinée
> (téléportée vers body avec zoom gestuel / pagination par balayage / zoom à la
> molette) ; les mini-programmes n'ont pas de document ni d'équivalent de
> teleport, ce dépôt ne dessine donc pas la couche et appelle
> `uni.previewImage` — H5 obtient une couche implémentée par le runtime uni,
> WeChat utilise la page d'aperçu native. Le composant ne rend que le conteneur
> du déclencheur ; le calcul des index (normalisation de loop / clampage), la
> sémantique d'ouverture/fermeture et le libellé d'accessibilité réutilisent
> tous les fonctions pures de share core. **Aucune API native de fermeture** :
> `close()` met seulement `modelValue = -1` et émet `close` ; la fermeture
> de la page d'aperçu native ne donne pas de callback, l'état contrôlé doit
> donc être clôturé par le consommateur au bon moment.

## Utilisation de base

Le composant enveloppe le contenu du déclencheur (default slot) ; on appelle
`open()` via `ref` pour ouvrir l'aperçu natif :

```vue
<template>
  <lh-image-preview
    ref="previewRef"
    :images="images"
    v-model="current"
  >
    <button @click="previewRef?.open()">Aperçu</button>
  </lh-image-preview>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const previewRef = ref<{ open: (index?: number) => void; close: () => void } | null>(null)
const current = ref(-1)
const images = [
  'https://example.com/1.png',
  'https://example.com/2.png',
  'https://example.com/3.png',
]
</script>
```

`open(index)` ouvre l'image 0 par défaut ; l'index est d'abord normalisé par
`resolveImagePreviewIndex` (loop reboucle par modulo / sans loop on clame aux
bornes), et ce n'est qu'en cas de succès que `modelValue` est réécrit et
`change` émis.

## Index de départ et ouverture/fermeture contrôlées

`v-model` lie l'index courant (-1 = fermé) ; écrire un index valide dans
`modelValue` depuis l'extérieur est interprété comme « ouvrir » (déclenche
l'aperçu natif), tandis que -1 est interprété comme « fermer » :

```vue
<lh-image-preview
  ref="previewRef"
  :images="images"
  v-model="current"
/>
```

```ts
// Ouvrir la 3e image (index 2)
previewRef.value?.open(2)
// Écriture contrôlée équivalente
current.value = 2
// Fermer : met -1 et émet close (aucune API native de fermeture, différence enregistrée)
previewRef.value?.close()
```

## Scénario de liste

Taper sur une miniature pour en prévisualiser l'image est l'usage classique des
détails produit / albums :

```vue
<view
  v-for="(src, i) in images"
  :key="i"
  @click="previewRef?.open(i)"
>
  <image :src="src" mode="aspectFill" />
</view>
```

## Props

| Prop | Description | Type | Par défaut |
| --- | --- | --- | --- |
| images | Liste des URLs d'images (les valeurs vides sont filtrées) | `string[]` | — |
| modelValue | Index courant (contrôlé ; -1 ou non défini = fermé) | `number` | `-1` |
| loop | Pagination en boucle (clamée aux deux extrémités si false) | `boolean` | `true` |
| showIndex | Afficher l'indicateur d'index (porté par l'aperçu natif ; enregistré comme sans effet) | `boolean` | `true` |
| swipeDuration | Durée de l'animation de balayage ms (enregistré comme sans effet) | `number` | `300` |
| closeOnPressOverlay | Fermer au tap sur la superposition (enregistré comme sans effet) | `boolean` | `true` |
| showClose | Afficher le bouton de fermeture sur desktop (enregistré comme sans effet) | `boolean` | `true` |
| minZoom | Borne basse du zoom à deux doigts (consommée par l'aperçu natif ; enregistrée comme sans effet) | `number` | `1` |
| maxZoom | Borne haute du zoom à deux doigts (consommée par l'aperçu natif ; enregistrée comme sans effet) | `number` | `3` |
| label | Nom accessible (par défaut « Aperçu d'image i / N ») | `string` | — |
| customClass | Classe personnalisée (transmise au nœud racine) | `string` | — |
| sx | props de mise en page rapide sx | `LhSxProps` | — |

## Méthodes (defineExpose)

| Méthode | Description | Arguments |
| --- | --- | --- |
| open | Ouvrir l'aperçu : normalise l'index via `resolveImagePreviewIndex`, appelle `uni.previewImage` et, en cas de succès, réécrit modelValue et émet change | `index?: number` (0 par défaut) |
| close | Fermer l'aperçu : aucune API native de fermeture ; met modelValue = -1 et émet close | — |

## Événements

| Nom | Description | Args du callback |
| --- | --- | --- |
| update:modelValue | Réécriture de l'index (v-model) | `value: number` |
| change | Changement d'index (émis à l'ouverture / au basculement contrôlé) | `index: number` |
| close | Fermeture (émise par close ou par une écriture externe de -1) | — |

## Slot à portée

Le default slot sert de conteneur au déclencheur avec ces paramètres de portée :

| Param | Description | Type |
| --- | --- | --- |
| index | Index courant (-1 = fermé) | `number` |
| total | Nombre total d'images | `number` |
| indexText | Texte d'index (ex. `1 / 5` ; chaîne vide pour une liste vide) | `string` |
| open | Méthode d'ouverture (transmise pour que le déclencheur puisse l'appeler) | `(index?: number) => void` |
| close | Méthode de fermeture | `() => void` |

## Accessibilité

Le nœud racine porte `role="dialog"` + `aria-modal="true"` ; `aria-label` prend
par défaut la chaîne « Aperçu d'image i / N » de share core et peut être
personnalisé avec `label`.

## Différences de plateforme

- **Dégradation en coque fine native `uni.previewImage`** (disponible sur tous
  les ports) : le zoom et le balayage sont fournis par la page d'aperçu native,
  ce port n'implémente aucun geste ; **aucune personnalisation de l'opacité de
  la superposition, du bouton de fermeture, des boutons de pagination, de
  l'indicateur d'index ou de la durée du balayage** ; les props correspondantes
  n'existent que pour aligner la surface d'API (enregistrées comme sans effet).
- **Aucune API native de fermeture** : `close()` met seulement
  `modelValue = -1` et émet `close` ; la fermeture de la page d'aperçu native
  (tap sur zone vide / touche retour) ne donne pas de callback, l'état contrôlé
  est clôturé par le consommateur.
- **Repli sur échec d'ouverture** : `open()` enveloppe l'appel dans un
  try/catch ; dans les environnements extrêmes (ex. H5 sans l'objet uni
  injecté), l'erreur est journalisée en warn et ignorée — `modelValue` n'est
  pas réécrit et `change` n'est pas émis.
- **Garde liste vide** : quand `images` est vide (ou toutes ses valeurs le
  sont), `open()` passe silencieusement l'appel à l'API native et n'émet rien.
- **Produit de styles** : les règles `lh-image-preview` de la source de styles
  de share ciblent la forme auto-dessinée du web (superposition / boutons de
  pagination) ; la coque fine n'a pas de nœuds correspondants, ce composant ne
  consomme donc pas de produit style.css.

::: tip Différences avec la version Vue3
- La sémantique logique (normalisation de l'index, visibilité, libellé d'accessibilité) est identique à plus (même share core).
- La vue est passée d'une couche Viewer auto-dessinée à l'API native `uni.previewImage` (voir « Différences de plateforme »).
- Les gestes (zoom à deux doigts / pagination par balayage / zoom à la molette) sont entièrement portés par la capacité native et ne sont pas implémentés ici.
- Ajoute la prop `customClass` : les noms de classes personnalisés ne peuvent pas traverser styleIsolation sur uni-app, ils sont donc passés via une prop.
:::
