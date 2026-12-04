"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, fmtDay, fmtTime, toast } from "@/lib/client";
import type { S } from "./Timetable";

export default function MyBookings() {
  const [b, setB] = useState<S[] | null>(null);
  const load = useCallback(async () => { const r = await api<{ bookings: S[] }>("/bookings"); if (r.ok) setB(r.data.bookings); }, []);
  useEffect(() => { load(); }, [load]);
  async function cancel(sid: string) { const r = await api(`/bookings?sid=${sid}`, { method: "DELETE" }); if (r.ok) { toast("Booking cancelled."); load(); } }
  if (!b) return <div className="skeleton" />;
  return (
    <div className="stack">
      <div className="row between"><h3>Upcoming classes</h3><Link href="/classes" className="chip">+ Book more</Link></div>
      {b.length === 0 && <p className="mute">Nothing booked yet. <Link href="/classes" className="lime">Pick a class →</Link></p>}
      {b.map((s) => (
        <div key={s.sid} className="row between" style={{ padding: ".9rem 0", borderTop: "1px solid var(--line)" }}>
          <div><b>{s.title}</b> {s.status === "live" && <span className="chip" style={{ color: "var(--coral)" }}><i className="pulse-dot" /> LIVE</span>}<div className="mute" style={{ fontSize: ".85rem" }}>{fmtDay(s.startsAt)} · {fmtTime(s.startsAt)} · {s.coach_name}</div></div>
          <div className="row" style={{ gap: ".5rem" }}><Link className={"btn sm" + (s.status === "live" ? " coral" : " ghost")} href={`/live/${s.sid}`}>{s.status === "live" ? "Join" : "Room"}</Link>{s.status !== "live" && <button className="chip" onClick={() => cancel(s.sid)}>Cancel</button>}</div>
        </div>
      ))}
    </div>
  );
}
