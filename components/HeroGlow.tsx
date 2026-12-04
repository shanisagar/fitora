"use client";
import { useEffect, useRef } from "react";
export default function HeroGlow() {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = r.current; if (!el) return; const p = el.parentElement!; let x = p.clientWidth * 0.7, y = 200, tx = x, ty = y, raf = 0;
    const mv = (e: PointerEvent) => { const b = p.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; };
    const loop = () => { x += (tx - x) * 0.07; y += (ty - y) * 0.07; el.style.left = x + "px"; el.style.top = y + "px"; raf = requestAnimationFrame(loop); };
    p.addEventListener("pointermove", mv); loop(); return () => { p.removeEventListener("pointermove", mv); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={r} className="glow" aria-hidden />;
}
