"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

export default function AuthForm() {
  const router = useRouter(), sp = useSearchParams();
  const [mode, setMode] = useState<"signin" | "signup">(sp.get("mode") === "signup" ? "signup" : "signin");
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const next = sp.get("next")?.startsWith("/") && !sp.get("next")?.startsWith("//") ? sp.get("next")! : "/dashboard";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await api<{ user: { role: string } }>(mode === "signup" ? "/auth/signup" : "/auth/login", { body: f });
    setBusy(false);
    if (!r.ok) { setErr(r.data.error ?? "Something went wrong."); return; }
    const home = r.data.user.role === "admin" ? "/admin" : r.data.user.role === "coach" ? "/coach" : mode === "signup" ? "/pricing" : "/dashboard";
    router.push(next !== "/dashboard" ? next : home); router.refresh();
  }
  return (
    <form onSubmit={submit} className="card stack" style={{ padding: "2rem" }} noValidate>
      <div className="row" role="tablist">
        <button type="button" role="tab" aria-selected={mode === "signin"} className={"chip" + (mode === "signin" ? " on" : "")} onClick={() => setMode("signin")}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === "signup"} className={"chip" + (mode === "signup" ? " on" : "")} onClick={() => setMode("signup")}>Create account</button>
      </div>
      {mode === "signup" && <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" className="input" autoComplete="name" required /></div>}
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" autoComplete="email" required /></div>
      <div className="field"><label htmlFor="password">Password {mode === "signup" && <span className="mute">(8+ characters)</span>}</label><input id="password" name="password" type="password" className="input" minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "signup" ? "new-password" : "current-password"} required /></div>
      {err && <div className="err" role="alert">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create my account" : "Sign in"}</button>
    </form>
  );
}
