# cuánto dormir

Calculadora de ciclos de sueño en español, inglés y portugués de Brasil, con una pequeña guía sobre el buen dormir. Sitio estático hecho con Astro, sin frameworks en el navegador.

**Sitio:** https://cuantodormir.com

> **English summary.** *cuánto dormir* is a static, trilingual (es / en / pt-BR) sleep-cycle calculator built with Astro and plain TypeScript (≈6 KB of gzipped JS, no client framework). It computes bedtimes and wake-up times from 90-minute cycles plus sleep latency using real `Date` timestamps, so it handles midnight and DST correctly. It ships as a PWA that works offline, with hreflang, JSON-LD, a hand-built sitemap and no cookies or trackers. Code is MIT-licensed; written content and branding are not (see [License](#licencia)). The README below is in Spanish.

---

## Índice

- [Qué hace](#qué-hace)
- [Stack y principios](#stack-y-principios)
- [Empezar](#empezar)
- [Cómo se calcula](#cómo-se-calcula)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Idiomas y rutas](#idiomas-y-rutas)
- [Contenido](#contenido)
- [Configuración](#configuración)
- [Uso sin conexión (PWA)](#uso-sin-conexión-pwa)
- [SEO y datos estructurados](#seo-y-datos-estructurados)
- [Privacidad](#privacidad)
- [Verificación automática](#verificación-automática)
- [Despliegue](#despliegue)
- [Hacer tu propia versión](#hacer-tu-propia-versión)
- [Licencia](#licencia)

---

## Qué hace

Cuatro calculadoras, cada una con su propia página y URL:

| Pestaña | Entrada | Resultado |
| --- | --- | --- |
| Despertar a las… | hora de despertar + latencia | 6 horas para acostarse (de 6 a 1 ciclos) |
| Dormir ahora | latencia (y la hora actual del dispositivo) | 6 horas para despertar |
| Dormir a las… | hora de acostarse + latencia | 6 horas para despertar |
| Siesta | latencia (y la hora actual) | 4 horas para terminar la siesta (10, 18, 25 y 90 min) |

Además:

- **Ruedas de selección** tipo alarma, accesibles: cada columna es un `role="spinbutton"` que se maneja con el dedo, la rueda del ratón, arrastrando o con el teclado (flechas, Re Pág/Av Pág, Inicio/Fin), y anuncia el valor completo ("8:00 a. m.").
- **Estado en la URL** (`/?despertar=08:00&latencia=15`): el botón atrás, recargar y compartir funcionan. Las preferencias (latencia, ciclo, últimas horas) se guardan en `localStorage`, siempre dentro de `try/catch`.
- **Ajuste del ciclo** de 80 a 110 minutos (90 por defecto).
- **Guía** de artículos en Markdown, preguntas frecuentes, una página de método y una página de meditaciones y sonidos con videos de YouTube que solo cargan al tocarlos.
- **Funciona sin JavaScript** para leer: el texto, la navegación y una tabla de ejemplo ya calculada vienen en el HTML.

## Stack y principios

- **[Astro](https://astro.build/) 7** con salida 100 % estática. Cada página es HTML real.
- **TypeScript sin framework** en el navegador. Presupuesto: ≤ 30 KB de JS y ≤ 25 KB de CSS comprimidos (hoy ≈ 6 KB y ≈ 6 KB); se comprueba en cada compilación.
- **CSS propio** con variables, en línea en cada página, sin destellos blancos al cargar (`color-scheme: dark`, fondo en el `<head>`). Transiciones entre páginas solo con CSS (`@view-transition`).
- **Identidad propia:** paleta de bosque de noche con acento de luciérnaga (variables en `src/styles/global.css`) y lenguaje de diccionario (línea silábica, entradas numeradas, notas en cursiva).
- **Fuentes alojadas en el sitio** con [Fontsource](https://fontsource.org/): Instrument Serif (títulos y horas) y Hanken Grotesk (interfaz, con cifras de ancho fijo para las ruedas), solo el subconjunto *latin*, con métricas de respaldo ajustadas para evitar saltos de diseño.
- **Accesibilidad** WCAG 2.2 AA: foco visible, áreas táctiles de 44 px, contraste ≥ 7.6:1 en toda la paleta, texto ampliable al 200 % sin desplazamiento horizontal, `prefers-reduced-motion` respetado.
- **Pruebas** con [Vitest](https://vitest.dev/).

## Empezar

Requisitos: Node 22.12 o más reciente.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build
```

```bash
npm run preview
```

- `npm run dev` y `npm run build` ejecutan antes `scripts/generar-marca.mjs`, que genera los íconos PNG, `favicon.ico` y `og-image.png` a partir del símbolo en SVG.
- `npm run build` termina con `scripts/verificar-build.mjs` (ver [Verificación automática](#verificación-automática)).

## Cómo se calcula

```
hora de despertar = hora de acostarse + latencia + n × ciclo
```

- **Despertar a las…:** `despertar − n × ciclo − latencia`, con n de 6 a 1. La hora de despertar es la próxima vez que llega esa hora; las opciones que ya pasaron se marcan.
- **Dormir ahora / Dormir a las…:** `inicio + latencia + n × ciclo`, con n de 1 a 6.
- **Siesta:** `ahora + latencia + duración` (10, 18, 25 o un ciclo completo).
- Las opciones de 5 y 6 ciclos llevan la etiqueta "Recomendado" (7 h 30 min a 9 h).

Todo se calcula en `src/lib/calculo.ts` con marcas de tiempo reales (`Date` y milisegundos), nunca sumando texto. Por eso el tiempo transcurrido es el real al cruzar la medianoche o un cambio de horario de verano, y la hora mostrada es la del reloj local en ese momento. `src/lib/hora.ts` formatea por idioma: `10:45 p. m.` (es), `10:45 PM` (en) y `22:45` (pt-BR, 24 horas).

Las pruebas (`tests/calculo.test.ts`) fijan la zona horaria con `process.env.TZ` y cubren un caso de referencia por pestaña, cruces de medianoche y los dos cambios de horario de 2026 en `America/New_York`. `tests/i18n.test.ts` comprueba que los tres archivos de textos tengan las mismas claves.

Las fuentes científicas de la fórmula y sus límites están en la página `/como-calculamos/` (`src/content/paginas/es/como-calculamos.md`).

## Estructura del proyecto

```
src/
  config/sitio.ts            Configuración: dominio, enlaces, parámetros, verificación, analítica
  i18n/es.json, en.json, pt.json   Textos de la interfaz
  i18n/rutas.ts              Rutas por idioma (selector, hreflang, canonical, sitemap)
  lib/calculo.ts             Núcleo de cálculo (funciones puras)
  lib/hora.ts                Formatos de hora y duración por idioma
  lib/esquemas.ts            JSON-LD (Organization, WebSite, WebApplication, Article, FAQPage…)
  lib/guia.ts, mapa.ts       Artículos, traducciones y páginas indexables
  scripts/                   JS del navegador: calculadora, ruedas, burbuja, idioma, PWA, videos
  components/, layouts/      Plantillas de Astro
  pages/                     Páginas finas por idioma + endpoints (sitemap, robots, llms.txt, sw.js, manifest)
  content/guia/              Artículos (Markdown); traducciones en guia/en/ y guia/pt/
  content/paginas/<idioma>/  Método, Acerca, Privacidad y el texto bajo cada calculadora
  content/preguntas/<idioma>.yaml  Preguntas frecuentes
  data/audios.json           Videos de YouTube elegidos
  styles/global.css          Diseño (paleta en variables CSS)
  marca/simbolo.mjs          Símbolo del logo (fuente de todos los íconos)
scripts/                     Generación de marca, verificación del build e IndexNow
public/                      CNAME, favicon.svg, logo.svg y archivo de clave de IndexNow
tests/                       Pruebas de Vitest
.github/workflows/deploy.yml Despliegue en GitHub Pages
```

## Idiomas y rutas

El español está en la raíz, el inglés en `/en/` y el portugués de Brasil en `/pt/`, con rutas traducidas (`/dormir-ahora/`, `/en/sleep-now/`, `/pt/dormir-agora/`). El mapa completo está en `src/i18n/rutas.ts`.

- Cada página es un HTML propio por idioma, con `hreflang` recíproco (`es`, `en`, `pt-BR` y `x-default` hacia el español).
- No hay redirecciones por idioma ni por país. Si el idioma del dispositivo es inglés o portugués y no hay una elección guardada, se muestra una barra que sugiere la otra versión.
- El selector de idioma lleva a la misma página en el otro idioma y conserva los datos del cálculo.
- Una página que no existe en un idioma (por ejemplo, un artículo sin traducir) enlaza al índice de la guía de ese idioma.

## Contenido

**Artículos** (`src/content/guia/*.md`): colección de Astro con este esquema (ver `src/content.config.ts`):

```yaml
titulo: "…"
descripcion: "…"            # ≤ 160 caracteres
publicado: 2026-11-24
actualizado: 2026-11-24
autora: "…"
revisado: false             # false = borrador
orden: 1                    # orden en el índice
calculadora: "siesta"       # despertar | ahora | acostarse | siesta
esencial: ["…", "…", "…"]  # caja "Lo esencial", máx. 3
fuentes:
  - titulo: "Autor (año). Título. Revista."
    url: "https://…"        # "" = enlace pendiente
traduccionDe: "slug-es"     # solo en traducciones
```

- Con `revisado: false`, el artículo se publica con un aviso de borrador, lleva `noindex` y no entra en el sitemap.
- Las traducciones van en `src/content/guia/en/` y `src/content/guia/pt/` y solo se publican con `revisado: true`.
- La plantilla añade migas de pan, fecha, tiempo de lectura, "Lo esencial" tras el primer párrafo, fuentes, autoría y un enlace a la calculadora correspondiente.

**Videos** (`src/data/audios.json`): `titulo`, `youtubeId`, `duracionMin`, `tipo` (`yoga-nidra`, `meditacion`, `escaneo-corporal` o `ambiente`), `canal` e `idioma`. Los elementos sin un ID válido de 11 caracteres se ignoran. Los de yoga nidra aparecen en la pestaña Siesta junto a la duración que coincide (±2 min); todos aparecen en `/para-dormir/`.

## Configuración

`src/config/sitio.ts` reúne todo lo configurable: dominio, enlaces (página de enlaces y donación), redes sociales (las vacías no se muestran), parámetros de la calculadora (ciclo, siestas, valores por defecto, límites), códigos de verificación de Google y Bing, IndexNow y analítica sin cookies (Cloudflare Web Analytics o GoatCounter; `proveedor: null` la apaga).

## Uso sin conexión (PWA)

- Un manifest por idioma (`/manifest.webmanifest`, `/en/…`, `/pt/…`) con íconos normales y *maskable*.
- `src/pages/sw.js.ts` genera el service worker con una versión nueva en cada compilación:
  - HTML: primero la red y, sin conexión, la copia guardada (ignorando la consulta de la URL).
  - Recursos: primero la caché.
  - Al registrarse, guarda la página actual, sus recursos y las demás calculadoras del mismo idioma, así que la calculadora funciona sin internet después de la primera visita.

## SEO y datos estructurados

- Título, descripción y un solo H1 por página; URL canónica; Open Graph y X/Twitter con `og-image.png`.
- `sitemap.xml` propio con `hreflang` y sin borradores; `robots.txt` que permite todo y nombra de forma explícita a los rastreadores de búsqueda y de IA; `llms.txt` con un resumen del sitio.
- JSON-LD: `Organization` y `WebSite` en todas las páginas, `WebApplication` en las calculadoras, `Article` y `BreadcrumbList` en los artículos y `FAQPage` en las preguntas frecuentes.
- Bajo cada calculadora hay un texto explicativo, una tabla de ejemplo ya calculada, tres artículos relacionados y tres preguntas frecuentes (campo `calculadoras` en `src/content/preguntas/*.yaml`), todo legible sin JavaScript.
- Los artículos están en los tres idiomas, unidos por `traduccionDe` y con `hreflang` recíproco. `tituloSeo` (opcional) acorta el `<title>` sin cambiar el H1.

## Privacidad

Sin cookies, sin anuncios y sin fuentes externas. Las visitas se cuentan con Cloudflare Web Analytics, que no usa cookies ni sigue a las personas entre sitios. YouTube solo se carga desde `youtube-nocookie.com` y solo cuando la persona toca el video; antes se muestra una tarjeta propia, no la miniatura de YouTube. Nunca se pide la ubicación: se usa la hora del dispositivo.

## Verificación automática

`scripts/verificar-build.mjs` revisa `dist/` después de cada compilación y falla si:

- el JS supera 30 KB o el CSS de alguna página supera 25 KB (comprimidos);
- un borrador no lleva `noindex` o aparece en el sitemap;
- un `hreflang` no es recíproco o apunta a una página inexistente;
- una página indexable falta en el sitemap, o una página tiene más de un H1;
- el título o la descripción de una calculadora exceden 60 o 155 caracteres, o falta su tabla de ejemplo;
- falta algún archivo obligatorio (robots, sitemap, llms.txt, manifest, íconos, og-image, sw.js, 404, CNAME);
- el CSS usa blanco o negro puros.

## Despliegue

`.github/workflows/deploy.yml` se ejecuta con cada push a `main`:

1. `npm ci` y `npm test`.
2. Compilación con [`withastro/action`](https://github.com/withastro/action) (incluye la verificación).
3. Publicación con `actions/deploy-pages`.
4. Envío de las URL del sitemap a IndexNow, solo si `indexNow.activo` es `true` en `sitio.ts`.

El dominio propio se declara en `public/CNAME` y en `site` de `astro.config.mjs`.

## Hacer tu propia versión

El código es libre de reutilizar (ver [Licencia](#licencia)); los textos y la marca no. Para publicar tu propia calculadora:

1. Haz un fork o clona el repositorio.
2. En `src/config/sitio.ts`, cambia el dominio, la marca, la autoría, los enlaces y las redes. Deja vacíos los códigos de verificación, apaga IndexNow y pon `analitica.proveedor` en `null` (o tu propio token) hasta tener los tuyos.
3. Cambia el dominio en `public/CNAME` y en `site` de `astro.config.mjs`.
4. Borra `public/6ce26cb303bfb8f7252c1bf1a2edab5f.txt` y genera tu propia clave de IndexNow (el nombre del archivo y su contenido deben coincidir con `indexNow.clave`).
5. Reemplaza el símbolo en `src/marca/simbolo.mjs`, `public/favicon.svg` y `public/logo.svg`, y el nombre en `scripts/generar-marca.mjs`.
6. Escribe tus propios textos en `src/i18n/`, `src/content/` y `src/data/audios.json`. Los artículos, preguntas y páginas actuales no se pueden reutilizar.
7. Ajusta la paleta en las variables de `src/styles/global.css` y comprueba el contraste.
8. Ejecuta `npm test` y `npm run build` y publica `dist/` donde prefieras (GitHub Pages, Cloudflare Pages, Netlify…).

Las sugerencias y los reportes de errores son bienvenidos en los *issues* del repositorio.

## Licencia

- **Código:** [MIT](LICENSE). Incluye todo lo que hay en `src/` salvo lo indicado abajo, además de `scripts/`, `tests/` y los archivos de configuración.
- **Textos, marca e identidad visual: todos los derechos reservados.** No entran en la licencia MIT:
  - los artículos, páginas y preguntas de `src/content/`;
  - los textos de la interfaz de `src/i18n/`;
  - el nombre "cuánto dormir", el logo y el símbolo (`src/marca/`, `public/favicon.svg`, `public/logo.svg`) y las imágenes que se generan a partir de ellos.

  Si haces tu propia versión, usa otro nombre, otro logo y tus propios textos.
- Las fuentes Instrument Serif y Hanken Grotesk se distribuyen bajo la SIL Open Font License; los íconos de redes vienen de [simple-icons](https://simpleicons.org/) (CC0) y cada marca pertenece a su dueño.
