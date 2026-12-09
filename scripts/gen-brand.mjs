// Baza KZ brand assets: logo C ("osoba w bramie") built from the SSUEW sygnet's gate,
// plus PWA / Apple touch icons and the favicon.
// Usage: node scripts/gen-brand.mjs
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const ACCENT = "#2C4BFF";
const paths = [...readFileSync("public/brand/sygnet.svg", "utf8").matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
if (paths.length < 13) throw new Error("Nie znaleziono ścieżek sygnetu w public/brand/sygnet.svg");
// Cornice, keystone rays, rusticated bars and plinth of the gate — the five figures are replaced by one.
const FRAME = paths.slice(0, 13).map((d) => `<path d="${d}"/>`).join("");

// One figure in the sygnet's vocabulary (round head, pill body with flat foot), its head inside a
// dashed "magnifier" ring: someone the commission is looking for.
const CX = 53;
const HEAD_Y = 74;
const RING_R = 15.5;
// The ring opens at the bottom where the body passes through, like a magnifier's handle.
const NECK = 38; // half-width of the bottom opening, degrees
const pt = (deg) => {
  const a = (deg * Math.PI) / 180;
  return `${(CX + RING_R * Math.cos(a)).toFixed(2)} ${(HEAD_Y + RING_R * Math.sin(a)).toFixed(2)}`;
};
const arc = (from, to) => `M${pt(from)}A${RING_R} ${RING_R} 0 ${to - from > 180 ? 1 : 0} 1 ${pt(to)}`;
const ring = (small) => {
  const width = small ? 3.4 : 2.9;
  const cap = ((width / 2 / RING_R) * 180) / Math.PI; // round caps reach this far past each end
  const from = 90 + NECK + cap;
  const to = 450 - NECK - cap;
  let d;
  if (small) d = arc(from, to);
  else {
    // 6 dashes, visible dash = 1.25 × visible gap, spread evenly over the open ring.
    const span = 360 - 2 * NECK;
    const gap = span / (6 * 1.25 + 5);
    const dash = gap * 1.25;
    d = Array.from({ length: 6 }, (_, i) => {
      const a = 90 + NECK + i * (dash + gap);
      return arc(a + cap, a + dash - cap);
    }).join("");
  }
  return `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round"/>`;
};
const PERSON = `<circle cx="${CX}" cy="${HEAD_Y}" r="8.6"/><rect x="${CX - 6.75}" y="87" width="13.5" height="32.4" rx="6.75"/>`;
const mark = ({ small = false } = {}) => `${FRAME}${PERSON}${ring(small)}`;

const svg = (color, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 106 120" fill="${color}" color="${color}" fill-rule="evenodd">${body}</svg>\n`;

writeFileSync("public/brand/baza-kz.svg", svg(ACCENT, mark()));
writeFileSync("public/brand/baza-kz-white.svg", svg("#fff", mark()));
console.log("wrote public/brand/baza-kz.svg, baza-kz-white.svg");

function iconSvg(size, { maskable = false, rounded = true } = {}) {
  const small = size <= 64;
  const pad = maskable ? 0.27 : small ? 0.14 : 0.2; // maskable icons need the larger safe zone
  const h = size * (1 - 2 * pad);
  const scale = h / 120;
  const w = 106 * scale;
  const x = (size - w) / 2;
  const y = (size - h) / 2;
  const r = rounded ? size * 0.225 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A66FF"/><stop offset="1" stop-color="#1F3AE0"/></linearGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#g)"/>
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#shine)"/>
  <g transform="translate(${x} ${y}) scale(${scale})" fill="#fff" color="#fff" fill-rule="evenodd">${mark({ small })}</g>
</svg>`;
}

const out = [
  ["public/icons/icon-192.png", 192, {}],
  ["public/icons/icon-512.png", 512, {}],
  ["public/icons/maskable-512.png", 512, { maskable: true, rounded: false }],
  ["public/icons/apple-touch-icon.png", 180, { rounded: false }], // iOS applies its own mask
  ["public/icons/favicon-32.png", 32, {}],
];
for (const [file, size, opts] of out) {
  await sharp(Buffer.from(iconSvg(size, opts))).png().toFile(file);
  console.log("wrote", file);
}
