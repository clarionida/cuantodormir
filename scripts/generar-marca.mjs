// Genera los archivos de marca a partir del símbolo (src/marca/simbolo.mjs):
//   public/logo.svg              símbolo + "cuánto dormir" (texto convertido en trazos)
//   public/favicon.ico           32 px
//   public/apple-touch-icon.png  180 px
//   public/icon-192.png, icon-512.png, icon-maskable-512.png
//   public/og-image.png          1200 × 630, para cuando se comparte un enlace
// Se ejecuta antes de cada compilación (npm run build y npm run dev).
// Los PNG e ICO generados están en .gitignore.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import opentype from 'opentype.js';
import { SIMBOLO, simboloSvg } from '../src/marca/simbolo.mjs';

const require = createRequire(import.meta.url);
const raiz = fileURLToPath(new URL('..', import.meta.url));
const publico = (archivo) => `${raiz}public/${archivo}`;

const FONDO = '#0F1915';
const ACENTO = '#E2D86C';
const TEXTO = '#ECEADF';
const TEXTO_SUAVE = '#AAB6AE';
const NIEBLA = '#9CC3D2';
const LINEA = '#2C3D35';

// Fuente de los títulos (Instrument Serif), desde npm.
const rutaFuente = require.resolve('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff');
const buffer = await readFile(rutaFuente);
const fuente = opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));

/** Convierte un texto en un trazo SVG con Instrument Serif. */
function textoEnTrazo(texto, x, y, tamano) {
  const trazo = fuente.getPath(texto, x, y, tamano);
  return { d: trazo.toPathData(2), ancho: fuente.getAdvanceWidth(texto, tamano) };
}

/** El símbolo dentro de un cuadro de lado `lado`, centrado, ocupando `escala`. */
function simboloEn(lado, escala, color = ACENTO) {
  const tam = lado * escala;
  const desplazamiento = (lado - tam) / 2;
  return `<g transform="translate(${desplazamiento} ${desplazamiento}) scale(${tam / 32})">${simboloSvg(color)}</g>`;
}

function icono(lado, { escala = 0.8, redondeo = 0 } = {}) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}" viewBox="0 0 ${lado} ${lado}">` +
      `<rect width="${lado}" height="${lado}" rx="${redondeo}" fill="${FONDO}"/>` +
      simboloEn(lado, escala) +
      `</svg>`,
  );
}

async function png(svg, archivo, lado) {
  await sharp(svg, { density: 300 }).resize(lado, lado).png({ compressionLevel: 9 }).toFile(publico(archivo));
}

/** Un .ico que contiene un PNG de 32 px (formato admitido por todos los navegadores actuales). */
async function ico(svg, archivo) {
  const datos = await sharp(svg, { density: 300 }).resize(32, 32).png().toBuffer();
  const cabecera = Buffer.alloc(6);
  cabecera.writeUInt16LE(0, 0); // reservado
  cabecera.writeUInt16LE(1, 2); // tipo: icono
  cabecera.writeUInt16LE(1, 4); // una imagen
  const entrada = Buffer.alloc(16);
  entrada.writeUInt8(32, 0); // ancho
  entrada.writeUInt8(32, 1); // alto
  entrada.writeUInt8(0, 2); // paleta
  entrada.writeUInt8(0, 3); // reservado
  entrada.writeUInt16LE(1, 4); // planos
  entrada.writeUInt16LE(32, 6); // bits por píxel
  entrada.writeUInt32LE(datos.length, 8);
  entrada.writeUInt32LE(6 + 16, 12);
  await writeFile(publico(archivo), Buffer.concat([cabecera, entrada, datos]));
}

// ── Logo con nombre ──────────────────────────────────────────────────────────
function logoSvg() {
  const alto = 48;
  const nombre = textoEnTrazo('cuánto dormir', 56, 35, 36);
  const ancho = Math.ceil(56 + nombre.ancho + 4);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="cuánto dormir">` +
    `<g transform="translate(4 4) scale(1.25)">${simboloSvg(ACENTO)}</g>` +
    `<path d="${nombre.d}" fill="${TEXTO}"/>` +
    `</svg>\n`
  );
}

// ── Imagen para compartir (1200 × 630) ──────────────────────────────────────
// Bosque de noche con algunas luciérnagas: puntos cálidos con un halo suave.
function luciernagas(ancho, alto, cantidad, semilla = 11) {
  // Generador pseudoaleatorio fijo: siempre quedan en el mismo lugar.
  let s = semilla;
  const azar = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  let salida = '';
  for (let i = 0; i < cantidad; i++) {
    const x = (azar() * ancho).toFixed(1);
    const y = (alto * 0.35 + azar() * alto * 0.65).toFixed(1);
    const r = (1.2 + azar() * 1.6).toFixed(2);
    const o = (0.35 + azar() * 0.5).toFixed(2);
    salida += `<circle cx="${x}" cy="${y}" r="${(r * 5).toFixed(1)}" fill="url(#halo)" opacity="${o}"/>`;
    salida += `<circle cx="${x}" cy="${y}" r="${r}" fill="${ACENTO}" opacity="${o}"/>`;
  }
  return salida;
}

function ogSvg() {
  const nombre = textoEnTrazo('cuánto dormir', 0, 0, 132);
  const silabas = textoEnTrazo('cuán·to dor·mir', 0, 0, 34);
  const lema1 = textoEnTrazo('Las horas que te dejan', 0, 0, 50);
  const lema2 = textoEnTrazo('despertar con ligereza.', 0, 0, 50);
  const x = 110;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">` +
      `<defs>` +
      `<radialGradient id="claro" cx="0.78" cy="0.05" r="0.85"><stop offset="0" stop-color="#1F3329"/><stop offset="0.6" stop-color="#132019"/><stop offset="1" stop-color="${FONDO}"/></radialGradient>` +
      `<radialGradient id="halo"><stop offset="0" stop-color="${ACENTO}" stop-opacity="0.45"/><stop offset="1" stop-color="${ACENTO}" stop-opacity="0"/></radialGradient>` +
      `</defs>` +
      `<rect width="1200" height="630" fill="url(#claro)"/>` +
      luciernagas(1200, 630, 26) +
      `<g transform="translate(${x} 92) scale(2.6)">${simboloSvg(ACENTO)}</g>` +
      `<g transform="translate(${x} 318)"><path d="${nombre.d}" fill="${TEXTO}"/></g>` +
      `<g transform="translate(${x + 4} 372)"><path d="${silabas.d}" fill="${NIEBLA}"/></g>` +
      `<line x1="${x}" y1="410" x2="${x + 560}" y2="410" stroke="${LINEA}" stroke-width="2"/>` +
      `<g transform="translate(${x} 475)"><path d="${lema1.d}" fill="${TEXTO}"/></g>` +
      `<g transform="translate(${x} 535)"><path d="${lema2.d}" fill="${TEXTO_SUAVE}"/></g>` +
      `</svg>`,
  );
}

await writeFile(publico('logo.svg'), logoSvg());
await ico(icono(32, { escala: 0.9, redondeo: 7 }), 'favicon.ico');
await png(icono(180, { escala: 0.72 }), 'apple-touch-icon.png', 180);
await png(icono(192, { escala: 0.78, redondeo: 40 }), 'icon-192.png', 192);
await png(icono(512, { escala: 0.78, redondeo: 108 }), 'icon-512.png', 512);
// Ícono "maskable": el símbolo dentro de la zona segura (círculo del 80 %).
await png(icono(512, { escala: 0.56 }), 'icon-maskable-512.png', 512);
await sharp(ogSvg()).png({ compressionLevel: 9 }).toFile(publico('og-image.png'));

console.log(`Marca generada (${SIMBOLO.viewBox}): logo.svg, favicon.ico, íconos y og-image.png`);
