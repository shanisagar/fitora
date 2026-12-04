"use client";
import { useState } from "react";
import { api } from "@/lib/client";
import { GOALS } from "@/lib/seed";

export default function LeadForm({ source = "home" }: { source?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle"), [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setState("busy");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await api("/leads", { body: { ...f, source } });
    if (r.ok) setState("done"); else { setState("idle"); setErr(r.data.error ?? "Could not submit."); }
  }
  if (state === "done") return <div className="okmsg" role="status">Thanks! A Corelab coach will reach out within a day. Meanwhile, grab your ₹19 month 👇</div>;
  return (
    <form onSubmit={submit} className="stack" noValidate>
      <div className="form2">
        <div className="field"><label htmlFor="ln">Your name</label><input id="ln" name="name" className="input" required autoComplete="name" /></div>
        <div className="field"><label htmlFor="lc">Phone or email</label><input id="lc" name="contact" className="input" required autoComplete="email" /></div>
        <div className="field"><label htmlFor="lg">Main goal</label><select id="lg" name="goal" className="input">{GOALS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select></div>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
      <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Get my free call-back"}</button>
    </form>
  );
}
