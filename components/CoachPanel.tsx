"use client";
import { useCallback, useEffect, useState } from "react";
import { api, fmtDay, fmtTime, toast } from "@/lib/client";
import ProfileEditor from "./ProfileEditor";

type S = { sid: string; title: string; style: string; startsAt: number; endsAt: number; coach_name: string; status: "upcoming" | "live" | "ended"; registered: number; link: string };
type A = { id: number; name: string; attended: number };

function Card({ s, admin }: { s: S; admin: boolean }) {
  const [link, setLink] = useState(s.link), [saved, setSaved] = useState(s.link), [busy, setBusy] = useState(false), [open, setOpen] = useState(false), [att, setAtt] = useState<A[] | null>(null), [err, setErr] = useState("");
  async function save() {
    setBusy(true); setErr(""); const r = await api("/coach/links", { method: "PUT", body: { sid: s.sid, url: link } }); setBusy(false);
    if (r.ok) { setSaved(link); toast(link ? "Stream link saved. Booked members can now join." : "Link removed."); } else setErr(r.data.error ?? "Failed.");
  }
  async function toggle() {
    setOpen(!open); if (att) return;
    const r = await api<{ attendees: A[] }>("/coach/attendees?sid=" + s.sid); if (r.ok) setAtt(r.data.attendees); else setErr(r.data.error ?? "Failed.");
  }
  async function mark(a: A) {
    const next = a.attended ? 0 : 1; setAtt((p) => p!.map((x) => (x.id === a.id ? { ...x, attended: next } : x)));
    const r = await api("/coach/attendance", { body: { sid: s.sid, userId: a.id, attended: !!next } }); if (!r.ok) { toast(r.data.error ?? "Failed."); setAtt((p) => p!.map((x) => (x.id === a.id ? { ...x, attended: a.attended } : x))); }
  }
  return (
    <article className="card stack" style={s.status === "live" ? { borderColor: "var(--coral)" } : undefined}>
      <div className="row between">
        <div><h3>{s.title} {s.status === "live" && <span className="chip" style={{ color: "var(--coral)", verticalAlign: "middle" }}><i className="pulse-dot" /> LIVE</span>}</h3>
          <p className="mute">{fmtDay(s.startsAt)} · {fmtTime(s.startsAt)} – {fmtTime(s.endsAt)} · {s.style}{admin ? ` · ${s.coach_name}` : ""}</p></div>
        <span className="chip">{s.registered} registered</span>
      </div>
      <div className="field"><label htmlFor={"l" + s.sid}>Stream link (Zoom, Google Meet, YouTube Live…)</label>
        <div className="row" style={{ flexWrap: "nowrap" }}><input id={"l" + s.sid} className="input" type="url" inputMode="url" placeholder="https://meet.google.com/abc-defg-hij" value={link} onChange={(e) => setLink(e.target.value)} />
          <button className="btn sm" onClick={save} disabled={busy || link === saved}>{busy ? "…" : "Save"}</button></div>
        {saved ? <small style={{ color: "var(--lime)" }}>✓ Live. Members who booked see "Join the live stream" 5 minutes before start.</small> : <small className="coral">No link yet. Members will see a waiting room until you add one.</small>}</div>
      {err && <div className="err" role="alert">{err}</div>}
      <div><button className="chip" onClick={toggle} aria-expanded={open}>{open ? "Hide" : "Show"} attendees ({s.registered})</button></div>
      {open && (att ? (att.length ? <ul style={{ listStyle: "none", display: "grid", gap: ".4rem" }}>{att.map((a) => <li key={a.id} className="row between" style={{ padding: ".5rem 0", borderTop: "1px solid var(--line)" }}><span>{a.name}</span><button className={"chip" + (a.attended ? " on" : "")} aria-pressed={!!a.attended} onClick={() => mark(a)}>{a.attended ? "✓ Attended" : "Mark attended"}</button></li>)}</ul> : <p className="mute">No bookings yet.</p>) : <div className="skeleton" style={{ height: 60 }} />)}
    </article>
  );
}

function Schedule({ admin }: { admin: boolean }) {
  const [list, setList] = useState<S[] | null>(null), [err, setErr] = useState("");
  const load = useCallback(async () => { const r = await api<{ sessions: S[] }>("/coach/schedule"); r.ok ? setList(r.data.sessions) : setErr(r.data.error ?? "Could not load."); }, []);
  useEffect(() => { load(); }, [load]);
  if (err) return <div className="err" role="alert">{err}</div>;
  if (!list) return <div className="stack">{[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 160 }} />)}</div>;
  if (!list.length) return <div className="card center mute">No classes assigned to you in the next 7 days.</div>;
  const days = [...new Set(list.map((s) => fmtDay(s.startsAt)))];
  return <div className="stack" style={{ gap: "2rem" }}>{days.map((d) => <section key={d} style={{ padding: 0 }}><h3 className="lime" style={{ marginBottom: "1rem" }}>{d}</h3><div className="grid g2">{list.filter((s) => fmtDay(s.startsAt) === d).map((s) => <Card key={s.sid} s={s} admin={admin} />)}</div></section>)}</div>;
}

export default function CoachPanel({ admin }: { admin: boolean }) {
  const [tab, setTab] = useState<"classes" | "profile">("classes");
  if (admin) return <Schedule admin />; // admins edit coach profiles from the Admin > Coaches tab
  return (
    <div className="stack" style={{ gap: "1.5rem" }}>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "classes"} className={"chip" + (tab === "classes" ? " on" : "")} onClick={() => setTab("classes")}>My classes</button>
        <button role="tab" aria-selected={tab === "profile"} className={"chip" + (tab === "profile" ? " on" : "")} onClick={() => setTab("profile")}>My profile &amp; photo</button>
      </div>
      {tab === "classes" ? <Schedule admin={false} /> : <div className="card" style={{ padding: "2rem" }}><ProfileEditor /></div>}
    </div>
  );
}
