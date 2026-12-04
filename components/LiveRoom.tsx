"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fmtTime } from "@/lib/client";

type R = { title: string; coach: string; style: string; startsAt: number; endsAt: number; blurb: string; level: string; joinUrl: string | null };
export default function LiveRoom({ s }: { s: R }) {
  const [t, setT] = useState(0);
  useEffect(() => { setT(Date.now()); const i = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(i); }, []);
  const live = t >= s.startsAt && t < s.endsAt, ended = t >= s.endsAt, open = t >= s.startsAt - 5 * 60000;
  const diff = Math.max(0, (live ? s.endsAt : s.startsAt) - t), m = Math.floor(diff / 60000), sec = Math.floor((diff % 60000) / 1000), p = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="wrap" style={{ paddingBottom: 100 }}>
      <div className="page-head"><span className="eyebrow">{live ? "Live now" : ended ? "Class finished" : "Waiting room"}</span><h1 style={{ fontSize: "clamp(3rem,8vw,6rem)", margin: "1rem 0" }}>{s.title}</h1><p className="lead">with {s.coach} · {s.style} · {s.level} · {fmtTime(s.startsAt)}</p></div>
      <div className="grid g2">
        <div className="live-card stack" style={{ minHeight: 320, display: "grid", placeContent: "center", textAlign: "center" }}>
          {t === 0 ? null : ended ? <><h3>Thanks for training!</h3><Link href="/dashboard" className="btn" style={{ margin: "1rem auto 0" }}>Log your workout</Link></> : <>
            <span className="mute">{live ? "Class ends in" : "Starts in"}</span><div className="timer" style={{ fontSize: "6rem" }}>{p(m)}:{p(sec)}</div>
            {open ? (s.joinUrl ? <a className="btn coral" href={s.joinUrl} target="_blank" rel="noopener noreferrer">Join the live stream</a> : <p className="mute">The stream link appears here when your coach goes live.</p>) : <p className="mute">Room opens 5 minutes before class.</p>}</>}
        </div>
        <div className="card stack"><h3>Before you start</h3><p className="mute">{s.blurb}</p>
          <ul className="stack mute" style={{ paddingLeft: "1.2rem" }}><li>Clear a 2×2 m space and grab water.</li><li>Wear comfortable shoes (or bare feet for yoga).</li><li>Prop your phone or laptop where you can see the screen.</li><li>Stop if you feel pain or dizziness.</li></ul></div>
      </div>
    </div>
  );
}
