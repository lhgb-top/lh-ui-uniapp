# Qrcode código QR

Componente de código QR dibujado con la API canvas 2d (el codificador puro en JS propio `encodeQrcode` más el receptor canvas `drawQrcodeToCanvas` de share core, idéntico en web y mini-programas), sin dependencias de terceros. Sirve para compartir URLs, mostrar credenciales, etiquetas de activos y similares.

> **Diferencias de plataforma (registradas)**: este puerto usa la **forma canvas 2d** — las plantillas de mini-programas no pueden renderizar SVG (los estilos SVG de share qrcode apuntan al puerto web), por lo que este puerto consume las mismas funciones puras de codificación y dibujo de share core mediante `<canvas type="2d">`; la codificación (modo de bytes UTF-8, corrección de errores Reed-Solomon, selección de máscara, soporte completo de versiones 1-40) reutiliza share core; el puerto solo obtiene el contexto del canvas y programa los redibujados. Un `value` vacío o un texto que excede la capacidad degrada a un estado vacío (canvas borrado más una advertencia en consola; la capa de vista nunca lanza excepciones). El componente no tiene eventos ni slots y es totalmente controlado.

## Uso básico

```vue
<template>
  <lh-qrcode value="https://www.lhgb.top" />
</template>
```

## Tamaño y nivel de corrección de errores

`size` es la longitud del borde del canvas (px, 120 por defecto); `level` es el nivel de corrección de errores: a mayor nivel, mayor capacidad de corrección y mejor recuperación de daños:

```vue
<lh-qrcode value="lh-ui" :size="80" />
<lh-qrcode value="lh-ui" :size="160" level="H" />
```

## Versión y zona de silencio

`version` va de 1 a 40 (0 = elegir automáticamente la versión más pequeña que quepa); `margin` es la zona de silencio en módulos (4 por defecto, el mínimo de la especificación):

```vue
<lh-qrcode value="lh-ui" :version="5" />
<lh-qrcode value="lh-ui" :margin="1" />
<lh-qrcode value="lh-ui" :version="2" :margin="0" />
```

## Colores personalizados

`color` es el color de los módulos y `bgColor` el de fondo (si se omiten se usan los colores de respaldo de los tokens; el canvas no puede consumir cadenas `var(--lh-*)`):

```vue
<lh-qrcode value="https://www.lhgb.top" color="#B87800" bg-color="#F5F3EE" />
<lh-qrcode value="https://www.lhgb.top" color="#FFFFFF" bg-color="#2B4C7C" />
```

## Texto en chino y texto largo

La codificación usa el modo de bytes UTF-8 y admite chino; cuando el contenido excede la capacidad (1273 bytes en v40-H), el componente se protege con try/catch y degrada a un estado vacío:

```vue
<lh-qrcode value=" lh-ui · 琉璃瓦组件库 " />
```

## Props

| Prop | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| value | Texto a codificar (UTF-8, admite chino; la cadena vacía es el estado vacío) | `string` | `''` |
| level | Nivel de corrección de errores | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` |
| version | Versión 1-40 (0 = la versión más pequeña que cabe se elige automáticamente) | `number` | `0` |
| margin | Zona de silencio en módulos (mínimo de la especificación 4) | `number` | `4` |
| color | Color de primer plano (color de los módulos) | `string` | respaldo del color de texto |
| bgColor | Color de fondo | `string` | respaldo del color de fondo |
| size | Tamaño en px (ancho y alto del canvas) | `number` | `120` |
| customClass | Clase personalizada (reenviada al nodo raíz) | `string` | — |
| sx | props de diseño rápido sx | `LhSxProps` | — |

## Accesibilidad

El nodo raíz lleva la semántica `role="img"` y `aria-label` toma por defecto el texto codificado (con un nombre genérico de respaldo cuando está vacío), por lo que los lectores de pantalla pueden anunciar el contenido directamente.
