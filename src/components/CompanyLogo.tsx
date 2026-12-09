"use client";

import { useState } from "react";

// Monogram gradients in the Samorząd blue family, chosen per company so tiles are distinguishable.
const PALETTE: [string, string][] = [
  ["#6d84ff", "#2c4bff"],
  ["#5ac8fa", "#1f7ae0"],
  ["#7d7aff", "#4b3fd6"],
  ["#64d2c8", "#1d9a96"],
  ["#8fa3c8", "#4a5d82"],
  ["#5e9bff", "#1a4fd0"],
];

function initials(name: string) {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2)).toUpperCase();
}

function paletteFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export function CompanyLogo({ name, src, large }: { name: string; src: string | null; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [a, b] = paletteFor(name);
  return (
    <div className={large ? "logo logo-lg" : "logo"}>
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`Logo ${name}`} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="logo-initials" aria-hidden="true" style={{ ["--logo-a" as string]: a, ["--logo-b" as string]: b }}>
          {initials(name)}
        </span>
      )}
    </div>
  );
}
