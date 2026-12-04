"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export default function InviteForm({ token }: { token: string }) {
  const router = useRouter();
  const [who, setWho] = useState<{ name: string; email: string; role: string } | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [bad, setBad] = useState(false);
  useEffect(() => { api<{ name: string; email: string; role: string }>("/auth/invite?token=" + encodeURIComponent(token)).then((r) => r.ok ? setWho(r.data) : (setBad(true), setErr(r.data.error ?? "Invalid link."))); }, [token]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    if (f.password !== f.confirm) { setBusy(false); setErr("Passwords don't match."); return; }
    const r = await api<{ user: { role: string } }>("/auth/invite", { body: { token, password: f.password } }); setBusy(false);
    if (!r.ok) { setErr(r.data.error ?? "Could not set password."); return; }
    router.push(r.data.user.role === "admin" ? "/admin" : r.data.user.role === "coach" ? "/coach" : "/dashboard"); router.refresh();
  }
  if (bad) return <div className="card stack center"><h3>Link not valid</h3><p className="mute">{err}</p></div>;
  if (!who) return <div className="skeleton" style={{ height: 260 }} />;
  return (
    <form onSubmit={submit} className="card stack" style={{ padding: "2rem" }} noValidate>
      <p className="mute">Welcome, <b className="lime">{who.name}</b> ({who.email}). Choose a password to activate your {who.role} account.</p>
      <div className="field"><label htmlFor="p1">New password (8+ characters)</label><input id="p1" name="password" type="password" className="input" minLength={8} autoComplete="new-password" required /></div>
      <div className="field"><label htmlFor="p2">Confirm password</label><input id="p2" name="confirm" type="password" className="input" autoComplete="new-password" required /></div>
      {err && <div className="err" role="alert">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? "Saving…" : "Activate account"}</button>
    </form>
  );
}
