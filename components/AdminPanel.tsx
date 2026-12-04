"use client";
import { useCallback, useEffect, useState } from "react";
import { api, toast } from "@/lib/client";
import ProfileEditor from "./ProfileEditor";
import { LEVELS, STYLES, GOAL_IDS } from "@/lib/classes";

type Row = Record<string, any>;
const TABS = ["Overview", "Coaches", "Classes", "Members", "Plans", "Leads", "Audit"] as const;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function InviteBox({ path, onClose }: { path: string; onClose: () => void }) {
  const url = typeof location !== "undefined" ? location.origin + path : path;
  return (
    <div className="okmsg stack" role="status">
      <b>One-time link (valid 72 hours). Send it to them, it won't be shown again:</b>
      <input className="input" readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Invite link" />
      <div className="row"><button className="btn sm" onClick={() => { navigator.clipboard?.writeText(url); toast("Link copied"); }}>Copy link</button>
        <a className="btn ghost sm" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent("Activate your Corelab account: " + url)}`}>Share on WhatsApp</a>
        <button className="chip" onClick={onClose}>Done</button></div>
    </div>
  );
}

function useList<T = Row>(path: string, key: string) {
  const [rows, setRows] = useState<T[] | null>(null), [err, setErr] = useState("");
  const load = useCallback(async () => { const r = await api<Record<string, T[]>>(path); if (r.ok) { setRows(r.data[key]); setErr(""); } else setErr(r.data.error ?? "Could not load."); }, [path, key]);
  useEffect(() => { load(); }, [load]);
  return { rows, err, load };
}
const Loading = ({ err }: { err: string }) => err ? <div className="err" role="alert">{err}</div> : <div className="skeleton" />;

function Overview() {
  const [s, setS] = useState<Row | null>(null);
  useEffect(() => { api("/admin/stats").then((r) => r.ok && setS(r.data)); }, []);
  if (!s) return <div className="skeleton" />;
  const k: [string, number][] = [["Members", s.members], ["Active plans", s.activeMemberships], ["Revenue ₹", s.revenueInr], ["Bookings", s.bookings], ["New leads", s.newLeads]];
  return (<div className="stack">
    <div className="grid g3">{k.map(([l, v]) => <div key={l} className="card"><div className="kpi">{Number(v).toLocaleString("en-IN")}</div><span className="mute">{l}</span></div>)}</div>
    <div className="card" style={{ overflowX: "auto" }}><h3 style={{ marginBottom: "1rem" }}>Recent orders</h3>
      <table><thead><tr><th>Member</th><th>Plan</th><th>₹</th><th>Status</th><th>Via</th><th>When (UTC)</th></tr></thead><tbody>
        {s.orders.map((o: Row) => <tr key={o.id}><td>{o.name}</td><td>{o.plan_id}</td><td>{o.amount}</td><td>{o.status}</td><td>{o.provider}</td><td>{o.created_at}</td></tr>)}
        {!s.orders.length && <tr><td colSpan={6} className="mute">No orders yet.</td></tr>}</tbody></table></div></div>);
}

function Coaches() {
  const { rows, err, load } = useList("/admin/coaches", "coaches");
  const [invite, setInvite] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [editing, setEditing] = useState<Row | null>(null);
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg(""); const form = e.currentTarget;
    const r = await api<{ invite: { path: string } }>("/admin/coaches", { body: Object.fromEntries(new FormData(form)) }); setBusy(false);
    if (!r.ok) { setMsg(r.data.error ?? "Failed."); return; } form.reset(); setInvite(r.data.invite.path); load();
  }
  async function patch(id: number, body: Row) { const r = await api<{ invite?: { path: string } }>(`/admin/coaches/${id}`, { method: "PATCH", body }); if (!r.ok) return toast(r.data.error ?? "Failed."); if (r.data.invite) setInvite(r.data.invite.path); load(); }
  if (!rows) return <Loading err={err} />;
  return (<div className="stack">
    {invite && <InviteBox path={invite} onClose={() => setInvite("")} />}
    <form onSubmit={create} className="card stack" noValidate><h3>Add a coach</h3>
      <div className="form2"><div className="field"><label htmlFor="cn">Full name</label><input id="cn" name="name" className="input" required /></div>
        <div className="field"><label htmlFor="ce">Login email</label><input id="ce" name="email" type="email" className="input" required /></div>
        <div className="field"><label htmlFor="ct">Title</label><input id="ct" name="title" className="input" placeholder="Lead Yoga Teacher" /></div>
        <div className="field"><label htmlFor="cs">Specialty</label><input id="cs" name="specialty" className="input" placeholder="Yoga & Flexibility" /></div>
        <div className="field"><label htmlFor="cy">Years experience</label><input id="cy" name="years" type="number" min="0" max="60" className="input" defaultValue={3} /></div></div>
      <div className="field"><label htmlFor="cb">Bio</label><textarea id="cb" name="bio" className="input" rows={2} /></div>
      {msg && <div className="err" role="alert">{msg}</div>}<button className="btn" disabled={busy}>{busy ? "Creating…" : "Create coach & get invite link"}</button></form>
    <div className="card" style={{ overflowX: "auto" }}><table><thead><tr><th>Coach</th><th>Login</th><th>Status</th><th></th></tr></thead><tbody>
      {rows.map((c) => <tr key={c.id}><td><b>{c.name}</b><div className="mute" style={{ fontSize: ".8rem" }}>{c.title}</div></td><td>{c.email ?? <span className="mute">no login (sample coach)</span>}</td><td>{c.active ? "Active" : "Inactive"}</td>
        <td className="row" style={{ gap: ".4rem" }}><button className="chip" onClick={() => setEditing(c)}>Edit profile{c.has_photo ? "" : " · no photo"}</button>{c.user_id && <button className="chip" onClick={() => patch(c.id, { action: "invite" })}>New invite link</button>}
          <button className="chip" onClick={() => patch(c.id, { active: !c.active })}>{c.active ? "Deactivate" : "Activate"}</button></td></tr>)}</tbody></table></div>
    {editing && <div className="overlay" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setEditing(null)}><div className="modal" style={{ width: "min(640px,100%)" }}>
      <div className="row between" style={{ marginBottom: "1rem" }}><h3>{editing.name}</h3><button className="chip" onClick={() => setEditing(null)}>Close</button></div>
      <ProfileEditor coachId={editing.id} onSaved={load} /></div></div>}</div>);
}

function ClassForm({ init, coaches, onDone }: { init?: Row; coaches: Row[]; onDone: () => void }) {
  const [days, setDays] = useState<string>(init?.days ?? "123456"), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const body = { ...Object.fromEntries(new FormData(e.currentTarget)), days };
    const r = await api(init ? `/admin/classes/${init.id}` : "/admin/classes", { method: init ? "PATCH" : "POST", body }); setBusy(false);
    if (!r.ok) { setErr(r.data.error ?? "Failed."); return; } toast(init ? "Class updated" : "Class created"); onDone();
  }
  const d = (k: string, f: string | number = "") => init?.[k] ?? f;
  return (
    <form onSubmit={submit} className="stack" noValidate>
      <div className="form2">
        <div className="field"><label htmlFor="k1">Title</label><input id="k1" name="title" className="input" defaultValue={d("title")} required /></div>
        <div className="field"><label htmlFor="k2">Style</label><select id="k2" name="style" className="input" defaultValue={d("style", "Yoga")}>{STYLES.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="field"><label htmlFor="k3">Coach</label><select id="k3" name="coach_id" className="input" defaultValue={d("coach_id")}>{coaches.filter((c) => c.active || c.id === init?.coach_id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="field"><label htmlFor="k4">Start time (IST, 24h)</label><input id="k4" name="time" type="time" className="input" defaultValue={d("time", "07:00")} required /></div>
        <div className="field"><label htmlFor="k5">Duration (min)</label><input id="k5" name="duration" type="number" className="input" defaultValue={d("duration", 40)} /></div>
        <div className="field"><label htmlFor="k6">Level</label><select id="k6" name="level" className="input" defaultValue={d("level", "All levels")}>{LEVELS.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="field"><label htmlFor="k7">Goal</label><select id="k7" name="goal" className="input" defaultValue={d("goal", "weight-loss")}>{GOAL_IDS.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="field"><label htmlFor="k8">Capacity</label><input id="k8" name="capacity" type="number" className="input" defaultValue={d("capacity", 100)} /></div>
        <div className="field"><label htmlFor="k9">Calories (approx)</label><input id="k9" name="calories" type="number" className="input" defaultValue={d("calories", 250)} /></div>
      </div>
      <div className="field"><label>Runs on</label><div className="row" style={{ gap: ".4rem" }}>{DAYS.map((n, i) => <button type="button" key={n} aria-pressed={days.includes(String(i))} className={"chip" + (days.includes(String(i)) ? " on" : "")} onClick={() => setDays((p) => p.includes(String(i)) ? p.replace(String(i), "") : [...p, String(i)].sort().join(""))}>{n}</button>)}</div></div>
      <div className="field"><label htmlFor="k10">Description</label><textarea id="k10" name="blurb" className="input" rows={2} defaultValue={d("blurb")} /></div>
      {err && <div className="err" role="alert">{err}</div>}<button className="btn" disabled={busy}>{busy ? "Saving…" : init ? "Save changes" : "Create class"}</button>
    </form>
  );
}

function Classes() {
  const { rows, err, load } = useList("/admin/classes", "classes");
  const cs = useList("/admin/coaches", "coaches"); const [edit, setEdit] = useState<Row | "new" | null>(null);
  async function toggle(c: Row) { const r = await api(`/admin/classes/${c.id}`, { method: "PATCH", body: { active: !c.active } }); if (r.ok) load(); else toast(r.data.error ?? "Failed."); }
  if (!rows || !cs.rows) return <Loading err={err || cs.err} />;
  return (<div className="stack">
    <div className="row between"><p className="mute">Changes apply to future dates immediately. Pausing a class hides it from the timetable.</p><button className="btn sm" onClick={() => setEdit("new")}>+ New class</button></div>
    <div className="card" style={{ overflowX: "auto" }}><table><thead><tr><th>Time</th><th>Class</th><th>Coach</th><th>Days</th><th>Cap.</th><th></th></tr></thead><tbody>
      {rows.map((c) => <tr key={c.id} style={{ opacity: c.active ? 1 : 0.5 }}><td>{c.time}</td><td><b>{c.title}</b><div className="mute" style={{ fontSize: ".8rem" }}>{c.style} · {c.duration} min · {c.level}</div></td><td>{c.coach_name}</td><td>{[...c.days].map((x: string) => DAYS[+x][0]).join(" ")}</td><td>{c.capacity}</td>
        <td className="row" style={{ gap: ".4rem" }}><button className="chip" onClick={() => setEdit(c)}>Edit</button><button className="chip" onClick={() => toggle(c)}>{c.active ? "Pause" : "Resume"}</button></td></tr>)}</tbody></table></div>
    {edit && <div className="overlay" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setEdit(null)}><div className="modal" style={{ width: "min(640px,100%)" }}>
      <div className="row between" style={{ marginBottom: "1rem" }}><h3>{edit === "new" ? "New class" : "Edit class"}</h3><button className="chip" onClick={() => setEdit(null)}>Close</button></div>
      <ClassForm init={edit === "new" ? undefined : edit} coaches={cs.rows} onDone={() => { setEdit(null); load(); }} /></div></div>}
  </div>);
}

function Members() {
  const [q, setQ] = useState(""), [dq, setDq] = useState(""), [invite, setInvite] = useState(""), [plans, setPlans] = useState<Row[]>([]);
  useEffect(() => { const t = setTimeout(() => setDq(q), 300); return () => clearTimeout(t); }, [q]);
  useEffect(() => { api<{ plans: Row[] }>("/admin/plans").then((r) => r.ok && setPlans(r.data.plans)); }, []);
  const { rows, err, load } = useList("/admin/members?q=" + encodeURIComponent(dq), "members");
  async function act(id: number, body: Row) { const r = await api<{ invite?: { path: string } }>(`/admin/members/${id}`, { body }); if (!r.ok) return toast(r.data.error ?? "Failed."); if (r.data.invite) setInvite(r.data.invite.path); else toast("Done"); load(); }
  return (<div className="stack">
    {invite && <InviteBox path={invite} onClose={() => setInvite("")} />}
    <input className="input" placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search members" />
    {!rows ? <Loading err={err} /> : <div className="card" style={{ overflowX: "auto" }}><table><thead><tr><th>Member</th><th>Role</th><th>Plan</th><th>Bookings</th><th>Actions</th></tr></thead><tbody>
      {rows.map((m) => <tr key={m.id} style={{ opacity: m.disabled ? 0.5 : 1 }}><td><b>{m.name}</b><div className="mute" style={{ fontSize: ".8rem" }}>{m.email}</div></td>
        <td><select className="input" style={{ minHeight: 36, padding: ".3rem .6rem" }} value={m.role} aria-label={`Role for ${m.name}`} onChange={(e) => act(m.id, { action: "role", role: e.target.value })}><option>member</option><option>coach</option><option>admin</option></select></td>
        <td>{m.plan ?? <span className="mute">none</span>}</td><td>{m.bookings}</td>
        <td className="row" style={{ gap: ".4rem" }}>
          <select className="input" style={{ minHeight: 36, padding: ".3rem .6rem", width: 120 }} defaultValue="" aria-label={`Grant plan to ${m.name}`} onChange={(e) => { if (e.target.value && confirm(`Grant ${e.target.value} to ${m.name} for free?`)) act(m.id, { action: "grant", planId: e.target.value }); e.target.value = ""; }}><option value="">Grant plan…</option>{plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <button className="chip" onClick={() => act(m.id, { action: "reset" })}>Reset link</button>
          <button className="chip" onClick={() => act(m.id, { action: m.disabled ? "enable" : "disable" })}>{m.disabled ? "Enable" : "Disable"}</button></td></tr>)}
      {!rows.length && <tr><td colSpan={5} className="mute">No matches.</td></tr>}</tbody></table></div>}</div>);
}

function Plans() {
  const { rows, err, load } = useList("/admin/plans", "plans");
  async function save(e: React.FormEvent<HTMLFormElement>, id: string) { e.preventDefault(); const r = await api(`/admin/plans/${id}`, { method: "PATCH", body: Object.fromEntries(new FormData(e.currentTarget)) }); r.ok ? (toast("Plan saved"), load()) : toast(r.data.error ?? "Failed."); }
  if (!rows) return <Loading err={err} />;
  return (<div className="stack"><p className="mute">Price changes apply to new purchases immediately.</p>
    {rows.map((p) => <form key={p.id} onSubmit={(e) => save(e, p.id)} className="card form2" style={{ alignItems: "end" }}>
      <div className="field"><label htmlFor={"pn" + p.id}>Name</label><input id={"pn" + p.id} name="name" className="input" defaultValue={p.name} /></div>
      <div className="field"><label htmlFor={"pt" + p.id}>Tagline</label><input id={"pt" + p.id} name="tagline" className="input" defaultValue={p.tagline} /></div>
      <div className="field"><label htmlFor={"pp" + p.id}>Price ₹ / {p.period}</label><input id={"pp" + p.id} name="price" type="number" className="input" defaultValue={p.price} /></div>
      <button className="btn sm">Save</button></form>)}</div>);
}

function Leads() {
  const { rows, err, load } = useList("/admin/leads", "leads");
  async function set(id: number, status: string) { await api(`/admin/leads/${id}`, { method: "PATCH", body: { status } }); load(); }
  if (!rows) return <Loading err={err} />;
  return <div className="card" style={{ overflowX: "auto" }}><table><thead><tr><th>Name</th><th>Contact</th><th>Goal</th><th>Status</th><th>When (UTC)</th></tr></thead><tbody>
    {rows.map((l) => <tr key={l.id}><td>{l.name}</td><td>{l.contact}</td><td>{l.goal}</td><td><select className="input" style={{ minHeight: 36, padding: ".3rem .6rem" }} value={l.status} aria-label={`Status for ${l.name}`} onChange={(e) => set(l.id, e.target.value)}>{["new", "contacted", "converted", "dropped"].map((s) => <option key={s}>{s}</option>)}</select></td><td>{l.created_at}</td></tr>)}
    {!rows.length && <tr><td colSpan={5} className="mute">No leads yet.</td></tr>}</tbody></table></div>;
}

function Audit() {
  const { rows, err } = useList("/admin/audit", "log");
  if (!rows) return <Loading err={err} />;
  return <div className="card" style={{ overflowX: "auto" }}><table><thead><tr><th>When (UTC)</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead><tbody>
    {rows.map((l) => <tr key={l.id}><td>{l.created_at}</td><td>{l.actor_name}</td><td><span className="chip">{l.action}</span></td><td>{l.detail}</td></tr>)}
    {!rows.length && <tr><td colSpan={4} className="mute">Nothing yet. Admin actions are recorded here.</td></tr>}</tbody></table></div>;
}

export default function AdminPanel() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const V = { Overview, Coaches, Classes, Members, Plans, Leads, Audit }[tab];
  return (<div className="stack" style={{ gap: "1.5rem" }}>
    <div className="tabs" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={"chip" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>{t}</button>)}</div>
    <V /></div>);
}
