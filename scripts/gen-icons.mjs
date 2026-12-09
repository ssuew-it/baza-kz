// Generates PWA / Apple touch icons from the Samorząd sygnet: white sygnet on the institutional blue.
// Usage: node scripts/gen-icons.mjs
import { readFileSync } from "node:fs";
import sharp from "sharp";

const sygnet = readFileSync("public/brand/sygnet-white.svg", "utf8")
  .replace(/^<svg[^>]*>/, "")
  .replace(/<\/svg>\s*$/, "");

function iconSvg(size, { maskable = false, rounded = true } = {}) {
  const pad = maskable ? 0.3 : 0.22; // maskable icons need a larger safe zone
  const w = size * (1 - 2 * pad);
  const scale = w / 106;
  const h = 120 * scale;
  const x = (size - w) / 2;
  const y = (size - h) / 2;
  const r = rounded ? size * 0.225 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4A66FF"/><stop offset="1" stop-color="#1F3AE0"/>
    </linearGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#g)"/>
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#shine)"/>
  <g transform="translate(${x} ${y}) scale(${scale})" fill="#fff">${sygnet}</g>
</svg>`;
}

const out = [
  ["public/icons/icon-192.png", 192, {}],
  ["public/icons/icon-512.png", 512, {}],
  ["public/icons/maskable-512.png", 512, { maskable: true, rounded: false }],
  ["public/icons/apple-touch-icon.png", 180, { rounded: false }], // iOS applies its own mask
];
for (const [file, size, opts] of out) {
  await sharp(Buffer.from(iconSvg(size, opts))).png().toFile(file);
  console.log("wrote", file);
}
