"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
export default function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLElement>(null), inView = useInView(ref, { once: true }), [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return; const t0 = performance.now(); let raf = 0;
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1600); setV(Math.round(to * (1 - Math.pow(1 - p, 4)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <b ref={ref as React.RefObject<HTMLElement>}>{v.toLocaleString("en-IN")}{suffix}</b>;
}
