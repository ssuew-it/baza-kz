"use client";

import { useEffect } from "react";

const MAX_DEG = 5;

/**
 * tvOS-style focus parallax for [data-tilt] cards: the card leans toward the pointer and a specular
 * highlight follows it across the glass. Pointer (mouse/pen) only; off for reduced motion.
 * One delegated listener for the whole app; writes CSS variables inside requestAnimationFrame.
 */
export function TiltLayer() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let active: HTMLElement | null = null;
    let frame = 0;
    let last: PointerEvent | null = null;

    const reset = (el: HTMLElement) => {
      el.removeAttribute("data-tilting");
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    };

    const apply = () => {
      frame = 0;
      if (!active || !last) return;
      const r = active.getBoundingClientRect();
      const px = (last.clientX - r.left) / r.width;
      const py = (last.clientY - r.top) / r.height;
      active.style.setProperty("--ry", `${((px - 0.5) * 2 * MAX_DEG).toFixed(2)}deg`);
      active.style.setProperty("--rx", `${((0.5 - py) * 2 * MAX_DEG).toFixed(2)}deg`);
      active.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      active.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    };

    const onMove = (e: PointerEvent) => {
      if (reduce.matches || !fine.matches || e.pointerType === "touch") return;
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (el !== active) {
        if (active) reset(active);
        active = el;
        active?.setAttribute("data-tilting", "");
      }
      last = e;
      if (active && !frame) frame = requestAnimationFrame(apply);
    };

    const onLeave = () => {
      if (active) reset(active);
      active = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
