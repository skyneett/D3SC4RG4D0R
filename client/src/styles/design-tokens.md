# Sistema de diseño — Descargador de videos

Fuente de verdad visual: **Figma Community · Book Landing Page: Cozy Editorial UI**
- Archivo: `OYLEGfbli46Ruxnp2racDY`
- Página real: `Project` (`0:1`)
- Frame principal: `Book Landing page` (`2001:10`), 1280 × 4131
- Fecha de extracción: 2026-12-02

> Nota de fidelidad: el plan Starter de Figma agotó la cuota de la API (`Retry-After` ≈ 4,6 días) después de leer la estructura, los fondos, el CTA y varios espaciados. Los valores marcados **“inferido”** provienen del render PNG sin pérdida y de la inspección visual, no de capas profundas.

---

## 1. Tokens reales extraídos de Figma

### 1.1 Color

| Token | Hex | Uso real | Origen |
|---|---|---|---|
| `canvas` | `#FFFFFF` | Lienzo base | capa `2001:10` |
| `paper` | `#FDF8F5` | Fondo de About/Reviews | capa `2001:12`, `2001:97` |
| `paper-warm` | `#F8F3EF` | Fondo de Hero/Author | capa `2001:48`, `2001:75` |
| `paper-neutral` | `#F5F5F4` | Fondo del Footer | capa `2001:191` |
| `nav-glass` | `#FFF7ED` al 80 % | Nav con `backdrop-blur: 12px` | capa `2001:205` |
| `leather` | `#75584E` | Panel CTA y botón primario | capa `2001:174` |
| `peach` | `#FFDCBD` | Tarjeta destacada “Mystery” | render `2002-249` |
| `stone` | `#E7E2DD` | Tarjeta de cita | render `2002-249` |
| `ink` | `#231914` | Títulos y texto fuerte | render `2002-252` |
| `ink-soft` | `#6B6560` | Cuerpo de texto | inferido del render |
| `gold` | `#704B23` | Estrellas / detalles | render `2002-255` |

### 1.2 Tipografía

| Rol | Familia | Tamaño | Peso | Interlineado | Tracking | Origen |
|---|---|---|---|---|---|---|
| CTA display | **Newsreader Italic** | 60 px | 400 | 60 px (100 %) | -3 px | capa `2001:178` (real) |
| Título de sección | Newsreader | 48 px (inferido) | 400 | 1.05 | -1 px | render |
| Título de tarjeta | Newsreader Italic | 24 px (inferido) | 400 | 1.2 | 0 | render |
| Cuerpo | Sans (posible Inter) | 18 px (inferido) | 400 | 28 px | 0 | render |
| Etiqueta | Sans mayúsculas | 12 px (inferido) | 600 | 16 px | 1.5 px | render |
| Nav | Serif + sans | 14 px (inferido) | 400/500 | 20 px | 0 | render |

### 1.3 Espaciado y layout

| Token | Valor real | Uso |
|---|---|---|
| Sección vertical | `128 px` | About, Author, Reviews |
| Sección horizontal | `32 px` | todas las secciones |
| Hero container | `80 px` vertical / `32 px` horizontal | capa `2001:49` |
| CTA vertical | `70 px` | capa `2001:174` |
| Footer vertical | `48 px` | capa `2001:191` |
| Gap autor | `64 px` | capa `2001:76` |
| Gap reviews | `80 px` | capa `2001:98` |
| Gap CTA | `32 px` | capa `2001:174` |
| Escala de gaps | `8 / 16 / 32 / 64 / 80 px` | sistema |

### 1.4 Radios

| Token | Valor | Uso |
|---|---|---|
| `radius-cta` | `32 px` | panel CTA (real) |
| `radius-pill` | `999 px` | botones (visual) |
| `radius-cover` | `8 px` | portada del libro (visual) |
| `radius-card` | `12 px` | tarjetas (visual) |

### 1.5 Sombras y efectos

| Token | Valor | Uso |
|---|---|---|
| `shadow-nav` | `0 1px 2px rgba(0,0,0,.05)` | nav (real) |
| `blur-nav` | `12 px` | nav (real) |
| `shadow-card` | `0 12px 30px rgba(35,25,20,.08)` | tarjetas (inferido) |
| `shadow-cover` | `0 24px 50px rgba(35,25,20,.20)` | portada (inferido) |

### 1.6 Estructura de secciones (real)

| # | Sección | Nodo | Tamaño | Posición Y |
|---|---|---|---|---|
| 1 | Nav - TopAppBar | `2001:205` | 1280 × 80 | 0 |
| 2 | Hero Section | `2001:48` | 1280 × 921 | 80 |
| 3 | About / Synopsis | `2001:12` | 1280 × 874 | 1001 |
| 4 | Author Section | `2001:75` | 1280 × 832 | 1875 |
| 5 | Reviews Section | `2001:97` | 1280 × 718 | 2707 |
| 6 | Final CTA Section | `2001:174` | 960 × 390 | 3406 |
| 7 | Footer | `2001:191` | 1280 × 152 | 3970 |

Composición por sección:
1. **Nav**: marca a la izquierda, enlaces al centro, CTA a la derecha.
2. **Hero**: copy a la izquierda (etiqueta, título grande, subtítulo con barra, párrafo, 2 botones), portada a la derecha.
3. **About**: título y párrafos a la izquierda; grid 2×2 a la derecha (Healing, Mystery, Solitude, cita).
4. **Author**: retrato circular con badge a la izquierda; etiqueta, nombre, bio, redes y “Read Bio” a la derecha.
5. **Reviews**: título centrado + 3 tarjetas con estrellas, cita, autor y medio.
6. **CTA**: panel marrón redondeado, título italic centrado, texto y 2 botones.
7. **Footer**: marca + copyright a la izquierda; enlaces legales a la derecha.

---

## 2. Adaptación a libro antiguo

### 2.1 Paleta adaptada

| Token CSS | Hex | Rol |
|---|---|---|
| `--paper` | `#F4E9D0` | Pergamino base |
| `--paper-light` | `#FBF3E3` | Página iluminada |
| `--paper-deep` | `#E7D6B4` | Sombra de página / lomo |
| `--ink` | `#3B2A1A` | Tinta sepia principal |
| `--ink-soft` | `#6B5A45` | Tinta secundaria |
| `--leather` | `#6B4423` | Cuero de cubierta |
| `--leather-deep` | `#4A2E18` | Cuero en sombra |
| `--wax` | `#8B2E2E` | Rojo sello |
| `--wax-deep` | `#6E2222` | Sello en sombra |
| `--gold` | `#B8923A` | Dorado envejecido |
| `--gold-soft` | `#D8BE7E` | Dorado claro |
| `--wood` | `#2A1B12` | Escritorio |
| `--wood-deep` | `#160D08` | Viñeta |
| `--shadow` | `rgba(59,42,26,.18)` | Sombra de papel |

### 2.2 Tipografía adaptada

| Token CSS | Fuente | Uso |
|---|---|---|
| `--font-display` | **IM Fell English** | Títulos, portada, CTA |
| `--font-type` | **Special Elite** | Input, etiquetas, microcopy |
| `--font-body` | **Crimson Text** | Párrafos y descripciones |

Escala:
- `h1`: `clamp(3.2rem, 7vw, 5.25rem)`, `line-height: .95`, `letter-spacing: -.02em`
- `h2`: `clamp(2.2rem, 4.5vw, 3.5rem)`, `line-height: 1.05`
- `h3`: `1.6rem / 1.2`
- `body`: `1.125rem / 1.7`
- `label`: `.72rem`, mayúsculas, `letter-spacing: .18em`, Special Elite
- `input`: `1.05rem`, Special Elite

### 2.3 Espaciado adaptado

- Base: `4 px`.
- Escala: `4, 8, 16, 24, 32, 48, 64, 96, 128`.
- Sección: `clamp(4.5rem, 9vw, 8rem)` vertical; `1.5rem` lateral.
- Contenedor: `max-width: 1200px`.
- Lomo del libro: `clamp(8px, 1.2vw, 18px)`.

### 2.4 Radios y sombras adaptados

| Token | Valor | Motivo |
|---|---|---|
| `--radius-paper` | `2px` | Borde de papel, no tarjeta moderna |
| `--radius-card` | `4px` | Ficha editorial |
| `--radius-pill` | `999px` | Marcapáginas / pestañas |
| `--radius-seal` | `50%` | Sello de cera |
| `--shadow-book` | `0 30px 80px rgba(22,13,8,.55)` | Libro sobre madera |
| `--shadow-paper` | `0 18px 40px var(--shadow)` | Página elevada |
| `--shadow-lift` | `0 8px 20px rgba(59,42,26,.22)` | Hover de botón |
| `--shadow-press` | `inset 0 3px 6px rgba(59,42,26,.28)` | Botón hundido |

Textura:
- Ruido SVG con `feTurbulence`, opacidad `.05`.
- Manchas de tinta decorativas en `--ink` con opacidad `.06–.12`.
- Bordes irregulares con `clip-path` o máscaras SVG.
- Esquinas dobladas en cards y páginas.

---

## 3. Qué se conserva y qué se cambia

### Se conserva
- Orden editorial de secciones: nav → hero → sinopsis → autor → reseñas → CTA → footer.
- Hero a dos columnas con portada a la derecha.
- Sinopsis con texto a la izquierda y grid 2×2 a la derecha.
- Autor con retrato circular y badge.
- Reseñas en tres tarjetas.
- CTA en banda centrada con dos acciones.
- Contenedor de 1280 px, nav de 80 px, secciones de 128 px verticales y gaps de 32/64/80.
- Jerarquía tipográfica con un display serif italic y cuerpo legible.

### Se cambia
- Paleta crema/peach moderna → pergamino, sepia, cuero, sello y dorado.
- Newsreader + sans → IM Fell English + Special Elite + Crimson Text.
- Tarjetas planas y redondeadas (`12–32 px`) → papel con grano, borde irregular y radio `2–4 px`.
- Fondo de presentación azul → escritorio de madera oscura con viñeta.
- Página única → libro abierto de dos páginas en escritorio; una sola página apilada en móvil.
- CTA moderno → panel de cuero con sello de cera al completar.
- Iconos genéricos → ornamentos tipográficos (`❦ ✦ ❧`) y sellos SVG.
- Se añade la metáfora de portada 3D, marcapáginas MP3/MP4 y progreso como tinta.

---

## 4. Contrato para implementación

- Todos los colores, fuentes, espaciados, radios y sombras deben consumirse desde variables CSS/Tailwind; no valores sueltos.
- Respetar `prefers-reduced-motion`: sin rotaciones 3D, parallax ni tinta animada.
- Contraste mínimo AA sobre pergamino: `--ink` para texto principal, `--ink-soft` solo en cuerpos grandes.
- El foco visible usa `outline: 2px dashed var(--wax)` con offset de 4 px.
- La portada, el sello y los ornamentos no dependen de imágenes externas: SVG/CSS.
