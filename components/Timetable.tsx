"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, fmtDay, fmtTime, toast } from "@/lib/client";

export type S = { sid: string; title: string; style: string; coach_name: string; startsAt: number; endsAt: number; date: string; duration: number; level: string; goal: string; blurb: string; calories: number; capacity: number; booked: number; spotsLeft: number; mine: boolean; status: "upcoming" | "live" | "ended" };
const STYLES = ["All", "Zumba", "HIIT", "Yoga", "Dance", "Strength", "Mindful"];

export default function Timetable({ goal, limit, tabs = true, styleFilter = true }: { goal?: string; limit?: number; tabs?: boolean; styleFilter?: boolean }) {
  const router = useRouter();
  const [all, setAll] = useState<S[] | null>(null), [err, setErr] = useState(""), [day, setDay] = useState<string>(""), [style, setStyle] = useState("All"), [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const r = await api<{ sessions: S[] }>("/sessions?days=7");
    if (r.ok) { setAll(r.data.sessions); setErr(""); } else setErr(r.data.error || "Could not load classes.");
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, [load]);

  const days = useMemo(() => [...new Set((all ?? []).map((s) => s.date))], [all]);
  useEffect(() => { if (!day && days.length) setDay(days[0]); }, [days, day]);

  const list = useMemo(() => {
    let l = all ?? [];
    if (goal) l = l.filter((s) => s.goal === goal);
    if (style !== "All") l = l.filter((s) => s.style === style);
    if (tabs && !goal) l = l.filter((s) => s.date === day);
    return limit ? l.slice(0, limit) : l;
  }, [all, goal, style, day, tabs, limit]);

  async function book(s: S) {
    setBusy(s.sid);
    const r = await api("/bookings", { method: "POST", body: { sid: s.sid } });
    setBusy("");
    if (r.status === 401) { router.push("/auth?next=/classes"); return; }
    if (r.status === 402) { toast(r.data.error ?? "Start a plan to book."); router.push("/pricing"); return; }
    if (!r.ok) { toast(r.data.error ?? "Could not book."); return; }
    toast(`Booked: ${s.title}, ${fmtTime(s.startsAt)}. See you there! 🔥`); load();
  }
  async function cancel(s: S) {
    setBusy(s.sid); const r = await api(`/bookings?sid=${s.sid}`, { method: "DELETE" }); setBusy("");
    if (r.ok) { toast("Booking cancelled."); load(); } else toast(r.data.error ?? "Could not cancel.");
  }

  if (err) return <div className="err" role="alert">{err} <button className="chip" onClick={load}>Retry</button></div>;
  if (!all) return <div className="stack">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" />)}</div>;

  return (
    <div className="stack">
      {tabs && !goal && <div className="tabs" role="tablist">{days.map((d, i) => {
        const dt = new Date(d + "T00:00:00Z");
        return <button key={d} role="tab" aria-selected={day === d} className={"day" + (day === d ? " on" : "")} onClick={() => setDay(d)}>
          <small>{i === 0 ? "Today" : dt.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })}</small><b>{dt.getUTCDate()}</b></button>;
      })}</div>}
      {styleFilter && !goal && <div className="tabs">{STYLES.map((s) => <button key={s} className={"chip" + (style === s ? " on" : "")} onClick={() => setStyle(s)}>{s}</button>)}</div>}
      {list.length === 0 && <div className="card center mute">No classes match. Try another day or style.</div>}
      {list.map((s) => {
        const pct = Math.round((s.booked / s.capacity) * 100);
        return (
          <article key={s.sid} className="cls">
            <div className="t">{fmtTime(s.startsAt).replace(/ ?[ap]m/i, "")}<small>{fmtTime(s.startsAt).slice(-2).toUpperCase()} · {goal || !tabs ? fmtDay(s.startsAt) : `${s.duration} MIN`}</small></div>
            <div>
              <h3>{s.title} {s.status === "live" && <span className="chip" style={{ color: "var(--coral)", borderColor: "var(--coral)", verticalAlign: "middle" }}><i className="pulse-dot" /> LIVE</span>}</h3>
              <div className="meta"><span>{s.coach_name}</span>·<span>{s.style}</span>·<span>{s.level}</span>·<span>{s.duration} min</span>·<span>~{s.calories} kcal</span></div>
              <div className="meta" style={{ marginTop: ".5rem" }}><div className="bar" aria-hidden><i style={{ width: pct + "%", background: pct > 85 ? "var(--coral)" : undefined }} /></div><span>{s.spotsLeft <= 0 ? "Full" : s.spotsLeft < 25 ? `Only ${s.spotsLeft} spots left` : `${s.booked} joining`}</span></div>
            </div>
            <div className="act row" style={{ gap: ".5rem" }}>
              {s.status === "live" && s.mine ? <Link href={`/live/${s.sid}`} className="btn coral sm">Join live</Link>
                : s.mine ? <><Link href={`/live/${s.sid}`} className="btn ghost sm">Room</Link><button className="btn ghost sm" disabled={busy === s.sid} onClick={() => cancel(s)} aria-label={`Cancel ${s.title}`}>Cancel</button></>
                : <button className="btn sm" disabled={busy === s.sid || s.spotsLeft <= 0} onClick={() => book(s)}>{busy === s.sid ? "…" : s.spotsLeft <= 0 ? "Full" : s.status === "live" ? "Book & join" : "Book spot"}</button>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
