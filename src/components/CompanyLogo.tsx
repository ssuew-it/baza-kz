"use client";

import { useState } from "react";

function initials(name: string) {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2)).toUpperCase();
}

export function CompanyLogo({ name, src, large }: { name: string; src: string | null; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={large ? "logo logo-lg" : "logo"}>
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`Logo ${name}`} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="logo-initials" aria-hidden="true">
          {initials(name)}
        </span>
      )}
    </div>
  );
}
