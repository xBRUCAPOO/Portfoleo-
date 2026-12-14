# x BRUCAP.O.O. — Portfolio

Portfolio personal con estética HUD futurista (rojo y negro). Es una página **estática**: HTML + CSS + JavaScript puro, sin frameworks ni paso de compilación. Se publica en **Cloudflare Pages**: <https://portfolio-5cu.pages.dev>

> Versión actual: **V 1.3.0** (el texto está fijo en el footer de cada HTML).

---

## Índice

1. [Estructura del proyecto](#1-estructura-del-proyecto)
2. [Probarlo en tu computadora](#2-probarlo-en-tu-computadora)
3. [Guía rápida: cómo cambiar cosas](#3-guía-rápida-cómo-cambiar-cosas)
4. [Qué se hizo en esta versión](#4-qué-se-hizo-en-esta-versión)
5. [Carga y calidad (Lighthouse)](#5-carga-y-calidad-lighthouse)
6. [Contraste de colores](#6-contraste-de-colores)
7. [Protección anti-spam: qué cubre y qué no](#7-protección-anti-spam-qué-cubre-y-qué-no)
8. [Pendiente en el código](#8-pendiente-en-el-código)
9. [Pendiente FUERA del código (paso a paso)](#9-pendiente-fuera-del-código-paso-a-paso)

---

## 1. Estructura del proyecto

```
Portfoleo-/
├── index.html            Página principal (inicio, habilidades, proyectos, sobre mí, contacto)
├── Proyectos.html        Listado de los 10 proyectos (cada tarjeta lleva a su página)
├── proyecto/             UNA página por proyecto (elix, elix-beta, medebe, azafran, cuantofalta, booking, fortnite, nuestromuro, ajedrez, reating)
├── Redes.html            Mis redes
├── Habilidades.html      "EN PROCESO" (página real pendiente; la navbar enlaza a la sección del index)
├── 404.html              Página de error (Cloudflare la sirve sola para cualquier URL inexistente)
│
├── css/
│   ├── styles.css        GLOBAL: variables, navbar, botones, tarjetas, fondo, footer, temas de proyecto, responsive
│   ├── index.css         Solo del index (arranque, hero, habilidades, proyectos, formulario)
│   ├── proyectos.css     Solo del listado Proyectos.html
│   ├── proyecto.css      Solo de las páginas de proyecto (portada, carrusel, barras de lenguajes, equipo)
│   ├── redes.css         Solo de Redes
│   ├── habilidades.css   Solo de Habilidades
│   └── 404.css           Solo del 404
│
├── js/
│   ├── script.js         GLOBAL: lluvia, partículas, navbar, animaciones, sonidos, FX/SFX, barra de carga
│   ├── index.js          Solo del index (arranque, escritura de roles, filtro, formulario anti-spam)
│   ├── proyecto.js       Solo de las páginas de proyecto (carrusel, ampliar foto, barras de lenguajes)
│   ├── redes.js          Arma el enlace mailto: del Gmail
│   ├── habilidades.js    Log de terminal de la página en proceso
│   └── 404.js            Muestra la ruta que no existe y arregla los enlaces si se abre como archivo
│
├── assets/
│   ├── icons/            favicon "xB", iconos de celular
│   │   ├── tech/         logos de tecnologías (Python, HTML, CSS...)
│   │   └── social/       logos de redes (YouTube, GitHub...)
│   ├── img/              imagen para compartir (og-image.png), logos de proyectos
│   │   └── projects/<slug>/   banner + capturas + detalles de cada proyecto (hoy: imágenes de ejemplo)
│   ├── sounds/           hover / click / success / error (.wav)
│   └── docs/             aquí va tu CV: cv.pdf (ver paso 9.5)
│
├── _headers              Cabeceras de seguridad y caché para Cloudflare Pages
├── robots.txt            Indicaciones para buscadores
├── sitemap.xml           Lista de páginas para Google (incluye Proyectos y las 6 de proyecto/)
├── site.webmanifest      Nombre/icono si alguien agrega la web a su pantalla de inicio
└── README.md             Este archivo
```

**Regla de oro:** lo que se usa en todas las páginas va en `css/styles.css` y `js/script.js`; lo que es de una sola página va en su propio `.css`/`.js` con el mismo nombre del HTML.

Todos los archivos tienen comentarios al inicio y en cada bloque con cuatro datos: **qué es, cómo funciona, cómo modificarlo y qué hace**.

---

## 2. Probarlo en tu computadora

Abrir `index.html` con doble clic funciona (la 404 también se ve con estilos al abrirla como archivo), pero **las rutas sin `.html` (`/Redes`, `/proyecto/medebe`) solo se prueban con un servidor**. Desde la carpeta del proyecto:

```bash
python -m http.server 8000
```

y abre <http://localhost:8000>. (Para detenerlo: `Ctrl + C`.) Con Python no se ve la 404 personalizada al escribir una URL inexistente; esa parte solo la sirve Cloudflare.

---

## 3. Guía rápida: cómo cambiar cosas

| Quiero cambiar... | Dónde |
|---|---|
| **Colores, tipografías, tiempos de animación** | `css/styles.css`, sección **1. VARIABLES** (arriba del todo). Cambias el valor y se aplica a toda la web. El color de la web (rojo) son las variables `--accent*` (`--accent-rgb` lleva el mismo color en R, G, B para los `rgba(...)`); el JS (lluvia de código y partículas) lo lee de ahí, así que cambiar esas variables cambia toda la web. `--danger` es el rojo de errores y nivel Junior (va aparte). Si algún día lo cambias a otro color, el texto sobre fondos de acento (botón CONTACTAR, selección, «saltar al contenido») tendría que pasar a negro si el nuevo color es claro. |
| **Color de cada participante** | `css/proyecto.css`, sección 7: cada tarjeta usa `--person-color` (por defecto el color de la web; las pendientes, gris). Para darle su color a alguien: `style="--person-color: #ff8a00"` en su `<a class="tile team-card">`; el brillo y el borde se calculan solos. |
| **Colores de cada proyecto** | `css/styles.css`, sección 1, variables `--project-N-color / -bright / -glow` (los usan la tarjeta del index y la página del proyecto, clase `.theme-pN`) |
| **Texto, datos y fotos de una página de proyecto** | `proyecto/<nombre>.html` (ver «Agregar un proyecto» y «Cambiar las imágenes de un proyecto») |
| **Texto del hero / frases que se escriben solas** | `index.html` (hero) y `js/index.js` → lista `ROLES` |
| **Código que rota en el hero** | `js/index.js` → lista `CODE_BLOCKS` |
| **Cantidad de partículas / velocidad de la lluvia** | `js/script.js` → objeto `CONFIG` (arriba) |
| **Enlace del botón CONTACTAR (hoy va a Instagram)** | Busca `class="nav-cta"` y cambia su `href`. **Está repetido en todos los HTML (11)** (la navbar se copia en cada uno): cámbialo en todos. |
| **Datos para Google (título, descripción)** | En el `<head>` de cada HTML: `<title>`, `meta description`, `og:*`, `twitter:*` |

### Agregar una habilidad
En `index.html`, sección `#habilidades`: copia una `<div class="tile skill-card ...">` completa y cambia icono, nombre, descripción y el **porcentaje** (el texto `60%` es el único lugar donde se define el nivel). Nivel de color: `skill-level--junior`, `--intermediate` o `--expert`. El icono va en `assets/icons/tech/`.

### Agregar un proyecto
1. Copia `proyecto/medebe.html` como `proyecto/<nombre>.html` y cambia: `<title>`, descripción, `canonical`, `og:*`, JSON-LD, la clase del `<body>` (`theme-pN`), los textos, las barras de lenguajes y las tarjetas de participantes.
2. Crea la carpeta `assets/img/projects/<nombre>/` con `banner.webp`, `captura-1..4.webp` y `detalle-1..3.webp` (ver abajo).
3. Pon el logo cuadrado en `assets/img/projects/<nombre>.webp`.
4. En `index.html`, sección `#proyectos`: copia un `<article class="flip-card flip-card--pN ...">`, cambia `N` por el siguiente número y apunta `[ VER MÁS ]` a `proyecto/<nombre>.html`. `data-tech="..."` define bajo qué filtro aparece.
5. En `css/styles.css`: agrega `--project-10-color / -bright / -glow` y la clase `.theme-p10` (copia la `.theme-p9`), y en `css/index.css` la línea `.flip-card--p10 { ... }` (hoy hay 9 proyectos, hasta `p9`).
6. En `Proyectos.html` agrega su tarjeta (copia otra `.proj-card`), en el pie de la página anterior/siguiente actualiza el enlace de "siguiente/anterior", y suma la URL a `sitemap.xml`.

### Cambiar las imágenes de un proyecto
Las imágenes de `assets/img/projects/<nombre>/` que todavía llevan escrito «IMAGEN DE EJEMPLO» son de relleno. Reemplázalas **con el mismo nombre de archivo** y la web las toma sin tocar código:

| Archivo | Dónde se ve | Tamaño recomendado |
|---|---|---|
| `banner.webp` | Fondo de la portada (se desvanece hacia abajo) | 1600×640 |
| `captura-1.webp` … `captura-4.webp` | Carrusel (el clic en una foto la amplía) | 1280×720 |
| `detalle-1.webp` … `detalle-3.webp` | Los tres bloques de título + foto + texto | 960×640 |

Exporta en WebP calidad ~80 para que pese poco. Para agregar más fotos al carrusel, copia un `<li class="carousel-slide">` y su miniatura (un `<li>` dentro de `<ul class="carousel-thumbs">`); el contador y las flechas se ajustan solos. Tras cambiar una imagen, recarga con `Ctrl + F5` (los assets se guardan 7 días en caché, ver `_headers`).

### Videos
Además de fotos, el carrusel y los bloques aceptan **videos** (usa MP4 con H.264, idealmente < 10 MB; guárdalos en `assets/img/projects/<nombre>/`). No hace falta tocar CSS ni JS.

**En el carrusel**: copia un `<li class="carousel-slide">` y cambia la foto por un video. Su miniatura lleva el triángulo ▶ encima. Se pausa solo al pasar a otra diapositiva y no se amplía con el visor (ya tiene pantalla completa en sus controles).
```html
<li class="carousel-slide" aria-roledescription="diapositiva" aria-label="5 de 5">
  <video src="../assets/img/projects/<nombre>/demo.mp4" poster="../assets/img/projects/<nombre>/demo.webp"
         controls preload="metadata" playsinline></video>
</li>
<!-- y en <ul class="carousel-thumbs">: -->
<li><button type="button" aria-label="Ir al video"><img src="../assets/img/projects/<nombre>/demo.webp" alt="" width="1280" height="720" loading="lazy"><span class="thumb-play material-symbols-outlined" aria-hidden="true">play_arrow</span></button></li>
```
`poster` es la imagen que se ve antes de darle play (si no pones una, se usa el primer fotograma). Acuérdate de actualizar el «de N» y el contador `1 / N`.

**En un bloque de título + foto + texto**: dentro de `<figure class="proj-block-media">` reemplaza el `<button class="zoom">…</button>` por `<video src="…" controls preload="metadata" playsinline></video>`.

Para un video que se repita sin sonido (como un GIF) usa `autoplay muted loop playsinline` en lugar de `controls`.

Los controles que se ven no son los del navegador: `js/proyecto.js` (§5) pone unos propios con el color y el nombre del proyecto (estilos en `css/proyecto.css` §12). Los videos con `controls` traen botón de silenciar y barra de volumen. Cada archivo debe pesar menos de 25 MB (límite de Cloudflare Pages). Si un video con `controls` no tiene sonido, agrégale `data-sin-audio` para quitar el botón de silenciar.

### Mapas de Fortnite
Cada mapa tiene su tarjeta en `proyecto/fortnite.html` y su propia página `proyecto/mapas/mapa-<nombre>.html`, que se abre con el botón **VER** (`data-pagina` de la tarjeta). El nombre y el modo se cambian en los dos sitios. La grilla se divide sola en páginas laterales (2 filas por página). En cada página de mapa, las horas de «Tiempo invertido» y los participantes son de ejemplo. Las imágenes de los mapas están en `assets/img/projects/fortnite/mapas/`.

### Barras de lenguajes y participantes
- Cada lenguaje aparece dos veces con los mismos valores: como tramo de la barra apilada de arriba (`<span class="lang-seg" style="--pct:57.96; --c:#f1e05a">`) y como fila (`<li class="lang-row">`, con su `--pct`, `--c` y el texto del porcentaje). `--pct` es el porcentaje (0–100) y `--c` el color. Los comentarios del HTML explican el paso a paso. Los datos de MeDebe, Azafrán, CuantoFalta? y Booking son **una foto del 11/12/2026** y los de Nuestro Muro, Ajedrez Offline y Reating **del 12/12/2026**, tomadas de GitHub (bytes por lenguaje): si el repo cambia mucho, actualízalos a mano. La fecha de cada página se cambia en el texto «Datos al …» de su sección de lenguajes.
- ÉLIX, ÉLIX - BETA y Fortnite no tienen repositorio público, así que muestran «Tecnologías» (chips) en vez de barras.
- Las tarjetas con borde punteado «NOMBRE PENDIENTE» son para tus amigos: copia la tarjeta de «Bruca» y cambia nombre, usuario, rol y enlace.

### Agregar una red social
En `Redes.html`: copia una `<a class="tile redes-card ...">`, cambia `href`, el icono (`assets/icons/social/`) y los textos.

### Agregar un icono de Material Symbols (los iconos de línea: menú, flecha, etc.)
La lista `icon_names=` del enlace de Google Fonts **debe ser idéntica en todos los HTML** y estar en orden alfabético. Agrega el nombre **en todos los HTML (11, incluidos los de `proyecto/`)**. Así solo se descargan los iconos que se usan (unos 4 KB en vez de 353 KB). La lista actual tiene 24 nombres.

### Cambiar sonidos
Los 4 `.wav` están en `assets/sounds/`. Reemplázalos por los tuyos con el mismo nombre.

### Iconos, favicon e imagen para compartir
La carpeta `tools/` (scripts para generarlos) **se eliminó** porque no formaba parte de la web. Los resultados ya están hechos: `assets/icons/` (favicon **«xB»**, iconos de celular) y `assets/img/og-image.png`. Si algún día quieres regenerarlos, los scripts siguen en el historial de Git: `git checkout ffd460d -- tools` (requiere `pip install pillow`). Después de cambiar un favicon o una imagen: recarga con `Ctrl + F5`.

### Efectos (FX), sonidos (SFX) y animaciones de inicio
- Los visitantes tienen dos botones flotantes: **FX** (efectos) y **SFX** (sonidos).
- **FX siempre llega ENCENDIDO** en cada visita, incluso si el sistema del visitante pide «reducir movimiento» (decisión tuya). Si lo apaga, vale **solo para esa pestaña** (`sessionStorage`); al volver otro día, vuelve a estar encendido. SFX sí se recuerda entre visitas.
- Las animaciones de entrada duran **0,5 s** (`--dur-reveal`) y no empiezan hasta que la página terminó de cargar (`XB.ready`: evento `load` + fuentes, con tope de 10 s). Si la conexión es lenta se **alargan**: el index muestra «CARGANDO_» y luego «Esperando recursos…» en la pantalla de arranque, y las demás páginas muestran una barra roja fina arriba (`.load-bar`).
- La pantalla de arranque muestra el **icono de la página** (`<img class="boot-logo">`, el mismo archivo que el favicon, `assets/icons/favicon.svg`) encima del texto de terminal. Es HTML puro, así que se ve desde el primer instante aunque el JS tarde. Estilos: `css/index.css` §2.
- Para quitar la pantalla de arranque tipo terminal, borra el bloque `#boot-screen` de `index.html` (el resto sigue funcionando).

---

## 4. Qué se hizo en esta versión

### Novedades de la V 1.3.0
- **Páginas de proyecto** (`proyecto/*.html`, 9 en total): portada con imagen de fondo que se desvanece hacia abajo + icono y nombre, carrusel de capturas (flechas, miniaturas, teclado, ampliar con clic), descripción con ficha, bloques de título + foto + texto, barras de lenguajes estilo GitHub, tarjetas de participantes y navegación anterior/siguiente. Cada una usa los colores de su proyecto, tiene su propio `<title>`, Open Graph y JSON-LD. `Proyectos.html` pasó de «EN PROCESO» a un listado real. Tres proyectos se sumaron después, elegidos uno por uno entre tus repos públicos de GitHub: **Nuestro Muro**, **Ajedrez Offline** y **Reating** (su repo se llama `Reiting`, pero la app se presenta como «Reating»).
- **Colores**: todo el acento es **rojo fuerte** (`--accent #e60000`, `--accent-bright #ff1a1a`, `--accent-dim #8b0000`, texto pequeño `--accent-text #ff2a2a`); se eliminaron los tonos rosados y salmón. Un paso intermedio los pasó a celeste, pero se **volvió al rojo** a petición tuya. Las variables antes se llamaban `--red*`; ahora `--accent*` (así cambiar de color es tocar un solo bloque), y todo `rgba(...)` sale de `--accent-rgb`. `--danger` (`#ff2a2a`) es el rojo de errores del formulario/terminal y del nivel Junior. **ÉLIX** quedó en **morado rosado** (`--project-1-*`: `#dc50e6` / `#f07bf2`) y sus imágenes de ejemplo están repintadas de ese color. En las barras de lenguajes de las páginas de proyecto, **CSS va en azul claro** (`#4fc3f7`).
- **Tarjetas de participantes**: cada perfil usa su propio color (`--person-color`), no el del proyecto. Hoy tu tarjeta usa el rojo de la web y las pendientes, gris.
- **Pantalla de arranque**: ahora muestra el icono de la página («xB») con un resplandor que late mientras carga.
- **Favicon** cambiado de «x» a **«xB»** (SVG, ICO, iPhone, 192 y 512).
- **404**: se veía sin CSS porque usaba rutas relativas y Cloudflare la sirve en cualquier ruta (`/a/b/c`); ahora carga todo con rutas absolutas (y relativas si se abre como archivo).
- **FX siempre encendido por defecto** y animaciones de inicio de **0,5 s** que se alargan si la página tarda (ver «Efectos» en la sección 3).
- **Limpieza**: se eliminó `tools/`, `js/proyectos.js` (el listado no necesita JS) y las referencias a ellos (`robots.txt`, comentarios). `sitemap.xml` ahora incluye Proyectos y las 6 páginas de proyecto.

> Lo que sigue es el detalle de la V 1.2.0, que sigue vigente.

### Interfaz y estética
- Navbar unificada en **todas** las páginas. La sección en la que estás se marca en **blanco con línea roja** debajo (en el index se actualiza sola mientras haces scroll).
- Botón **CONTACTAR** destacado arriba (rojo, con pulso). Por ahora lleva a tu Instagram.
- Barra de progreso de scroll, brillo que sigue al mouse en las tarjetas, botón flotante "volver arriba", pantalla de arranque tipo terminal (una vez por sesión).
- Menú hamburguesa animado en celular.
- Página **404** propia con estética de terminal.
- Texto "descifrado" en títulos y esquinas HUD en tarjetas.

### Animaciones más fluidas
- La entrada de elementos usa `animation` con retrasos escalonados automáticos (antes los retrasos no se aplicaban nunca por un conflicto de CSS).
- La línea de escaneo se mueve con `transform` (antes animaba `top`, que obliga al navegador a recalcular el layout cada cuadro).
- La lluvia de código ahora usa `requestAnimationFrame` y **se pausa** cuando la pestaña no se ve o los efectos están apagados (antes corría siempre con `setInterval`).
- Transición suave entre páginas (View Transitions, donde el navegador lo soporte).

### Estructura y código
- Un CSS y un JS **global** + uno por página. Cada JS está en una función aislada (IIFE) para que nunca choquen las variables.
- Un solo estilo de botón (`.btn`) y una sola tarjeta base (`.tile`): antes había `.btn-primary`/`.glitch-btn` duplicados, tres clases para el nivel de habilidad, un listener de sonido por tarjeta y etiquetas `<style>` inyectadas desde JS.
- Variables CSS para colores, tiempos y curvas.

### Errores de lógica / redundancias que se encontraron y corrigieron
- **Gmail**: la tarjeta enlazaba a un *borrador dentro de tu propia cuenta* (roto para cualquier visitante). Ahora abre un `mailto:` (ver nota de privacidad en 9.8).
- **Tarjetas de proyecto**: solo giraban con hover → en celular y con teclado no se podían ver. Ahora giran con toque (táctil) y con foco (teclado).
- **Mermaid**: el icono apuntaba a una URL que daba 404 desde antes. Reemplazado.
- `--project-4-glow` tenía un valor inválido.
- `<div href>` (inválido) → enlaces `<a>` reales.
- `.hero-poo` era `inline`, así que el efecto glitch con `transform` no hacía nada.
- Elementos aún sin animar eran `visibility:hidden`, lo que los volvía imposibles de enfocar con teclado.
- El canvas se borraba en cada resize del celular (aparece/desaparece la barra del navegador) → ahora solo reacciona a cambios de ancho.
- El formulario usaba `alert()` → mensajes dentro de la página.
- Versión inconsistente (1.1.1 / 1.0.1 según la página) → V 1.2.0 en todas.
- `Proyectos.html` y `Habilidades.html` tenían el mismo título y descripción → ahora cada una tiene el suyo.
- Todas las imágenes de proyectos tenían el alt "ÉLIX" → textos alternativos reales en las 33 imágenes del index.

### SEO / compartir
- `<title>` y `meta description` propios en cada página, `canonical`, Open Graph y Twitter Card, datos estructurados (JSON-LD `Person`).
- Imagen al compartir: `assets/img/og-image.png` (1200×630).
- Favicon (SVG + ICO), icono de iPhone, iconos 192/512 y `site.webmanifest`.
- `robots.txt` y `sitemap.xml`. Las páginas "en proceso" y la 404 llevan `noindex` para que Google no las muestre aún.

### Rendimiento
- **Antes:** ~28 imágenes pedidas a ~14 sitios externos (wikis, iconos, CDN), 9 pesos de fuente sin usar y una fuente de iconos completa de 353 KB.
- **Ahora:** todas las imágenes son locales (WebP/SVG), p. ej. el icono de Instagram pasó de 3840×2160 / 471 KB a 128 px / 3,9 KB. Solo se piden las fuentes y pesos usados y el subconjunto de iconos (3,7 KB). Único host externo: Google Fonts.
- `loading="lazy"` y `width`/`height` en las imágenes (sin saltos de diseño), caché configurada en `_headers`.

### Accesibilidad
- Enlace "Saltar al contenido", foco visible con teclado, `aria-current` en la navbar, `aria-pressed` en los botones FX/SFX, iconos decorativos con `aria-hidden`, respeto de `prefers-reduced-motion`.

### Anti-spam
Ver [sección 7](#7-protección-anti-spam-qué-cubre-y-qué-no).

### Mejoras opcionales que aceptaste
Barra de progreso de scroll · brillo que sigue al mouse · botón volver arriba · pantalla de arranque tipo terminal · reducir efectos (automático + botón) · botón silenciar sonidos · enlace saltar al contenido · analítica de Cloudflare (falta el token) · filtro de proyectos por tecnología · botón de descargar CV (oculto hasta que subas el PDF).

> No se agregó el cursor HUD personalizado (no lo elegiste).

---

## 5. Carga y calidad (Lighthouse)

Medido en local (servidor Python, emulación móvil con red lenta, que es el modo por defecto de Lighthouse):

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | Peso total |
|---|---|---|---|---|---|
| `index.html` | 94 | 96 | 100 | 100 | 281 KiB |
| `Redes.html` | 96 | 100 | 100 | 100 | 161 KiB |
| `404.html` | 97 | 100 | 100 | 63* | 139 KiB |

\* La 404 baja en SEO **a propósito**: lleva `noindex` para que Google no la indexe.

- Tiempo de bloqueo (TBT): **0 ms** en las tres. Desplazamiento de diseño (CLS): 0,007 en index/Redes.
- LCP ~2,5–2,9 s en emulación móvil lenta; en conexión normal es mucho menor.
- Lo único que baja Accesibilidad del index (96) es el contraste del código decorativo del hero (ver sección 6).
- **Mide también en producción** (en local no hay compresión ni CDN): <https://pagespeed.web.dev/> con la URL de Cloudflare.

---

## 6. Contraste de colores

Como pediste, **se te preguntó antes** de cambiar colores y elegiste corregir estos tres (ya aplicado, en `css/styles.css` sección 1):

| Antes | Problema | Ahora |
|---|---|---|
| Gris `#666` (texto secundario) | 3,0–3,5 : 1 | `#8a8a8a` (`--text-muted`) |
| Gris `#333` usado como **texto** | 1,3–1,6 : 1 | `#7a7a7a` (`--text-faint`). Como **borde** sigue `#333`. |
| Rojo en texto **pequeño** | 3,3–4,1 : 1 | `#ff2a2a` (`--accent-text`, ≈ 5,6 : 1 sobre negro). `--accent` (`#e60000`) queda para bordes y elementos grandes. |

Mínimo recomendado (WCAG AA): 4,5 : 1 para texto normal.

**Aún pendiente de tu decisión** (no lo toqué):

1. **Código del hero** (`--accent-dim` = `#8b0000` sobre negro, 9 px): **2,0 : 1**. Es decorativo (el bloque de código del hero), pero es lo único que Lighthouse reporta como fallo de contraste. Opciones: cambiar su color a `var(--accent-text)` (`#ff2a2a`, ≈ 5,6 : 1; se ve bastante más fuerte) o a un rojo algo más oscuro que dé 4,5 : 1 (más sobrio); dejarlo como está; o marcarlo como decorativo. Es la línea `color: var(--accent-dim);` de `css/index.css` (selector del bloque de código). **No cambies la variable `--accent-dim`**: también se usa para bordes en toda la web.
2. **Colores de proyecto usados como texto pequeño** (por ejemplo el morado `#ae00ff`, calculado ≈ 3,5 : 1, y el azul `#0095ff`, en `.btn-small` y etiquetas). Lighthouse no los marcó, pero **no los verifiqué uno por uno**. Si quieres cumplir AA ahí, hay que aclarar esos tonos solo para el texto (el borde/brillo puede quedar igual).

---

## 7. Protección anti-spam: qué cubre y qué no

El formulario de contacto (`js/index.js`) tiene:

- **Honeypot**: un campo oculto que los humanos no ven. Si un bot lo llena, el envío se descarta en silencio (el bot cree que funcionó).
- **Tiempo mínimo**: si se envía en menos de 3 segundos desde que se abrió la página, se rechaza.
- **Límite por visitante**: 1 envío cada 60 s y máximo 3 por hora (se guarda en su navegador).
- **Validaciones**: largo de cada campo, formato del email, máximo 2 enlaces en el mensaje.
- Botón bloqueado mientras se envía (evita doble clic).

⚠️ **Limitación honesta:** todo eso corre **en el navegador del visitante**. Un bot que llame directo a la API de Web3Forms con tu clave pública se lo salta. La protección real contra eso se activa en el panel de Web3Forms (captcha) — ver paso 9.2.

Otras acciones "protegidas": los botones de Instagram/YouTube/etc. son enlaces normales (no ejecutan nada), y el email de la tarjeta Gmail se arma con JavaScript (`js/redes.js`) para que los bots que leen el HTML no lo cosechen fácilmente.

---

## 8. Pendiente en el código

- [ ] **`Habilidades.html`**: sigue «EN PROCESO» y la navbar enlaza a la sección del index. Cuando la construyas: cambiar `noindex, follow` por `index, follow`, agregarla a `sitemap.xml` y actualizar su `<title>` y `meta description`.
- [ ] **Imágenes reales que faltan**: las que dicen «IMAGEN DE EJEMPLO» en `assets/img/projects/<nombre>/` (ver «Cambiar las imágenes de un proyecto»).
- [ ] **Logos de Nuestro Muro, Ajedrez Offline y Reating**: son monogramas de ejemplo (NM, AO, RT) en `assets/img/projects/nuestromuro.webp`, `ajedrez.webp` y `reating.webp`. Reemplázalos con el mismo nombre (unos 260×260 px).
- [ ] **Nombres de los participantes**: tarjetas «NOMBRE PENDIENTE» en ÉLIX (2), ÉLIX - BETA (2), Booking (2) y Fortnite (1).
- [ ] **Revisar los textos de las páginas de proyecto**: ÉLIX y Fortnite no tienen repositorio público, así que solo llevan lo que ya decía el index (hay que ampliarlos). Los de CuantoFalta?, Booking y Azafrán (gestor de clientes) se redactaron **a partir de los commits y el README de GitHub**, y los de Nuestro Muro, Ajedrez Offline y Reating **a partir de su código público** (lo que cuento está comprobado en el código, pero no sé el contexto: por ejemplo, si Ajedrez Offline fue un trabajo de clase o tuvo más participantes, o para qué usas Nuestro Muro). Confirma que describen bien lo que hace cada app y completa lo que falte.
- [ ] **Repos públicos que decidiste NO añadir** (para no volver a preguntar): un fork de un proyecto ajeno, los repos con regalos o cartas personales para otras personas, unos mods de Minecraft de terceros, ejercicios de clase y varias pruebas casi vacías. Los nombres no se listan aquí porque este README es público; si hace falta la lista, se vuelve a sacar de tu perfil de GitHub.
- [ ] **Tarjeta de MeDebe en el index** dice solo «gestionar deudas», mientras que la página del proyecto también cuenta Control Académico y Perfiles. Decide si unificar.
- [ ] **`WEB3FORMS_KEY`** en `js/index.js` (línea ~327): hoy está vacía = formulario en "modo desarrollo" (avisa que aún no envía). Ver paso 9.2.
- [ ] **`CONFIG.analyticsToken`** en `js/script.js` (línea ~38): token de Cloudflare Web Analytics. Ver paso 9.3.
- [ ] **Botón de descargar CV**: en `index.html` el botón tiene el atributo `hidden`. Quitarlo cuando subas el PDF (paso 9.5).
- [ ] **Logo del proyecto Fortnite Creativo**: la imagen original no se pudo descargar (el servidor la bloqueaba, así que no la forcé). Puse temporalmente un icono blanco de la "F". Reemplázala por tu propia imagen en `assets/img/projects/fortnite-creativo.webp` (también la usa la página de Fortnite).
- [ ] **Etiqueta de CuantoFalta**: en el original decía "[ Control De Deudas ]" (parecía copia de MeDebe). La cambié a **"[ Horarios Del Colegio ]"**. Verifica que sea lo correcto y edítala en `index.html`.
- [ ] Revisar el resto de textos del index (corregí faltas como "Bulvos" → "Bulbos", pero conviene que los leas con calma).
- [ ] **Cabecera `Content-Security-Policy`** en `_headers`: no se agregó porque hay que listar cada dominio permitido (Google Fonts, Web3Forms, Cloudflare) y un error la rompe. Es una mejora de seguridad extra, opcional.
- [ ] **Fuentes autohospedadas** (opcional): bajar Orbitron/Rajdhani/Share Tech Mono a `assets/fonts/` elimina el único host externo, mejora la velocidad y la privacidad.
- [ ] Decidir sobre los **contrastes pendientes** (sección 6).
- [ ] Si algún día agregas una dependencia o un build: actualizar este README y el comando de despliegue.

---

## 9. Pendiente FUERA del código (paso a paso)

### 9.1 Subir los cambios a GitHub y publicar en Cloudflare Pages

Los cambios están **solo en tu computadora**: no se hizo ningún commit.

1. Revisa qué cambió: `git status`
2. Agrega todo: `git add -A`
3. Crea el commit: `git commit -m "Rediseño: estructura por carpetas, animaciones, SEO, accesibilidad y anti-spam"`
4. Súbelo: `git push`
5. Cloudflare Pages lo detecta y publica solo en ~1 minuto.
6. Si es la primera vez o el proyecto no está conectado: Cloudflare Dashboard → **Workers & Pages** → tu proyecto → **Settings → Builds**. Configuración correcta: **Framework preset: None · Build command: (vacío) · Build output directory: `/`** (la raíz).
7. Entra a <https://portfolio-5cu.pages.dev> y revisa con `Ctrl + F5`.

> Nota: se eliminaron `styles.css` y `script.js` de la raíz (ahora están en `css/` y `js/`). Si algo apuntaba a las rutas viejas, ya no existen.

### 9.2 Activar el formulario de contacto (Web3Forms)

El formulario no envía nada hasta que hagas esto:

1. Entra a <https://web3forms.com> → **Create your Access Key** → escribe el email donde quieres recibir los mensajes. Te llega la clave a ese correo.
2. Abre `js/index.js`, busca `const WEB3FORMS_KEY = '';` y pega la clave entre las comillas. (La clave es pública por diseño, no es un secreto.)
3. Publica los cambios (9.1).
4. **Prueba real:** envía un mensaje desde la web publicada y confirma que llega a tu correo.
   - ⚠️ El código espera la respuesta `{ success: true }` de Web3Forms, pero **no pude probarlo contra el servicio real** (solo con uno simulado). Si el mensaje llega pero la web muestra error, revisa la respuesta en la consola del navegador (F12 → Network → `submit`) y ajusta `js/index.js` donde dice `data.success`.
5. **Activa el captcha** de Web3Forms (es la protección que sí frena a los bots, ver sección 7). Sigue la guía oficial, que explica qué opciones de captcha ofrece hoy y cómo se agrega el widget al formulario: <https://docs.web3forms.com/getting-started/customizations/spam-protection/spam-protection>. El paso exacto en su panel puede cambiar; la guía manda.
6. Una vez que funcione, el aviso de "modo desarrollo" desaparece solo (se oculta cuando la clave no está vacía).

### 9.3 Analítica de visitas (Cloudflare Web Analytics, gratis y sin cookies)

Opción A (más fácil): Cloudflare Dashboard → **Workers & Pages** → tu proyecto → pestaña **Metrics** → activa **Web Analytics**. No hay que tocar código. (Los nombres del panel pueden variar un poco.)

Opción B (con token): Cloudflare Dashboard → **Analytics & Logs → Web Analytics → Add a site** → copia el *token* → pégalo en `js/script.js` en `analyticsToken: ''`. Publica.

Usa **una sola** de las dos opciones, no ambas.

### 9.4 Google Search Console (aparecer en Google)

1. Ve a <https://search.google.com/search-console> → **Agregar propiedad** → tipo *Prefijo de URL* → `https://portfolio-5cu.pages.dev/`.
2. Verifica la propiedad con la opción **Etiqueta HTML** (te da un `<meta name="google-site-verification" ...>`; pégalo en el `<head>` del `index.html` y publica) y pulsa *Verificar*.
3. Menú **Sitemaps** → escribe `sitemap.xml` → *Enviar*.
4. Menú **Inspección de URL** → pega la URL de tu inicio → *Solicitar indexación*.
5. Google tarda de días a semanas en mostrarte. Para aparecer buscando tu nombre ayuda enlazar el portfolio desde tus redes (GitHub, Instagram, YouTube).

### 9.5 Subir tu CV

1. Guarda tu CV como `assets/docs/cv.pdf`.
2. En `index.html` busca el botón con `href="assets/docs/cv.pdf"` y borra el atributo `hidden`.
3. Publica (9.1).

### 9.6 Comprobar la imagen al compartir

Después de publicar, pega `https://portfolio-5cu.pages.dev` en:
- WhatsApp / Discord / Telegram (envíalo a un chat contigo mismo),
- <https://developers.facebook.com/tools/debug/> (Facebook; botón *Scrape Again* para refrescar),
- <https://www.opengraph.xyz/>.

⚠️ Estas plataformas **guardan en caché** la vista previa: si la cambias después, puede tardar en actualizarse.

### 9.7 Protecciones extra en Cloudflare (opcional, recomendado)

- Dashboard → tu dominio → **Security → Bots → Bot Fight Mode: ON** (solo si tienes dominio propio en Cloudflare; con `*.pages.dev` algunas opciones no aparecen).
- **Security → WAF → Rate limiting rules**: limitar las peticiones por IP si algún día recibes abuso.

### 9.8 Privacidad

- **Tu email `brunovalarolo@gmail.com` ahora es público** en la tarjeta de Redes (lo pediste así). Se ofusca contra bots básicos, pero un bot que ejecute JavaScript igual lo puede leer. Considera un alias o un correo dedicado al portfolio.
- Todo el contenido de esta carpeta se publica, incluido este README. Si prefieres que no se publique, avísame y se excluye con la configuración de salida.
- ⚠️ **Revisa tus repos públicos de GitHub por si alguno tiene datos reales de clientes** (hojas de cálculo con DNI/CUIL, etc.). Si es así, bórralos del repositorio **y de su historial**, o pasa ese repo a privado. La web no muestra ni enlaza ningún dato de clientes.
- Las páginas de proyecto citan tu usuario público de GitHub (`@xBRUCAPOO`) y su enlace; no incluyen repos de terceros ni datos de clientes.
- ⚠️ **Claves escritas en el código de repos públicos**: si alguna app tuya trae una clave de API en su código (por ejemplo la de una API de películas), cualquiera puede copiarla del repositorio. Lo más sencillo: genera una clave nueva en el servicio, bórrala del código y, si quieres que la app siga funcionando sin exponerla, pasa las consultas por una función de servidor (Cloudflare Pages Functions) que guarde la clave como variable secreta. La web del portfolio no incluye ninguna clave.
- Hay repos públicos tuyos con contenido personal de otras personas (cartas, fotos, regalos). No los usé en el portfolio; considera pasarlos a privados.
- Revisa los derechos de las imágenes de terceros (logos, arte de **Absolute Solver**, iconos de Fortnite/Steam/etc.). Si el portfolio es público, lo ideal es usar material propio o con licencia.

### 9.9 Dominio propio (opcional)

1. Compra un dominio y conéctalo en Cloudflare Pages → tu proyecto → **Custom domains**.
2. **Busca y reemplaza** `portfolio-5cu.pages.dev` por tu dominio en: todos los `.html` (11, incluidos los de `proyecto/`: canonical, `og:url`, `og:image`, JSON-LD), `robots.txt`, `sitemap.xml` y este README. (`site.webmanifest` no lleva dominio.)
3. Vuelve a enviar el sitemap en Search Console.

### 9.10 Pruebas finales que solo tú puedes hacer

- [ ] Abrir la web en **tu celular real** (Android/iPhone): menú, giro de tarjetas con el dedo, formulario, botón volver arriba.
- [ ] Probar con **otros navegadores** (Chrome, Firefox, Safari): el código se verificó con Edge.
- [ ] Escribir una URL inexistente (`/cualquier-cosa`) en la web publicada y ver la 404.
- [ ] Medir en <https://pagespeed.web.dev/> con la URL publicada (sección 5).
- [ ] Con el modo "reducir movimiento" del sistema activado, comprobar que **los efectos siguen encendidos** (es lo que pediste) y que el botón FX los apaga solo en esa pestaña.
- [ ] Abrir una página de proyecto en el celular: carrusel con el dedo (deslizar), ampliar una foto, barras de lenguajes.
- [ ] Con red lenta (F12 → Network → Slow 3G), recargar el index y una página interna: la animación de inicio debe esperar a que cargue.

---

*Cada archivo del proyecto trae sus propios comentarios con "qué es / cómo funciona / cómo modificarlo". Si algo no se entiende al leerlo, es un fallo del comentario: corrígelo o pídelo.*
