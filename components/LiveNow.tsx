"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fmtTime } from "@/lib/client";

type N = { sid: string; title: string; coach_name: string; startsAt: number; endsAt: number; style: string; duration: number; spotsLeft: number };
export default function LiveNow({ items, now }: { items: N[]; now: number }) {
  const [t, setT] = useState(now);
  useEffect(() => { const i = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(i); }, [now]);
  const next = items.find((s) => s.endsAt > t);
  if (!next) return <div className="live-card"><h3>Back tomorrow 7 AM</h3><p className="mute">Today's batches are done. Tomorrow's timetable is live.</p><Link href="/classes" className="btn" style={{ marginTop: "1rem" }}>See timetable</Link></div>;
  const live = t >= next.startsAt, diff = Math.max(0, (live ? next.endsAt : next.startsAt) - t);
  const h = Math.floor(diff / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000), p = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="live-card" aria-live="off">
      <svg className="ring" viewBox="0 0 200 200" aria-hidden><circle cx="100" cy="100" r="98" /><circle cx="100" cy="100" r="98" /><circle cx="100" cy="100" r="98" /></svg>
      <div className="row" style={{ gap: ".6rem" }}><i className="pulse-dot" /><span className="eyebrow" style={{ color: "var(--coral)" }}>{live ? "Live right now" : "Next class starts in"}</span></div>
      <div className="timer" style={{ margin: ".8rem 0" }}>{h > 0 && `${p(h)}:`}{p(m)}:{p(s)}</div>
      <h3 style={{ fontSize: "2rem" }}>{next.title}</h3>
      <p className="mute" style={{ margin: ".4rem 0 1.2rem" }}>with {next.coach_name} · {next.style} · {next.duration} min · {fmtTime(next.startsAt)}</p>
      <div className="row"><Link href="/classes" className="btn">{live ? "Join now" : "Reserve my spot"}</Link><span className="mute" style={{ fontSize: ".85rem" }}>{next.spotsLeft} spots left</span></div>
    </div>
  );
}
