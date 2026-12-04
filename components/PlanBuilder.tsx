"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { GOALS } from "@/lib/seed";

type Plan = { summary: { bmi: number; bmr: number; tdee: number; calories: number; proteinG: number; carbG: number; fatG: number; waterL: number }; week: { day: string; type: string; workout: string; note: string }[]; meals: { day: string; breakfast: string; lunch: string; snack: string; dinner: string }[]; tips: string[] };
type Input = Record<string, string | number>;

export default function PlanBuilder({ signedIn }: { signedIn: boolean }) {
  const [plan, setPlan] = useState<Plan | null>(null), [input, setInput] = useState<Input | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [tab, setTab] = useState<"workout" | "diet">("workout"), [edit, setEdit] = useState(true);
  useEffect(() => { if (!signedIn) return; api<{ input: Input | null; plan: Plan | null }>("/planner").then((r) => { if (r.ok && r.data.plan) { setPlan(r.data.plan); setInput(r.data.input); setEdit(false); } }); }, [signedIn]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await api<{ plan: Plan; input: Input }>("/planner", { body: Object.fromEntries(new FormData(e.currentTarget)) });
    setBusy(false);
    if (!r.ok) { setErr(r.data.error ?? "Could not build plan."); return; }
    setPlan(r.data.plan); setInput(r.data.input); setEdit(false); scrollTo({ top: 0, behavior: "smooth" });
  }
  const v = (k: string, d: string | number = "") => (input?.[k] ?? d) as string;
  if (!signedIn) return <div className="card center stack" style={{ padding: "3rem" }}><h3>Sign in to build your plan</h3><p className="mute">Free for every member. Takes 30 seconds.</p><div className="row" style={{ justifyContent: "center" }}><Link href="/auth?mode=signup&next=/plan" className="btn">Create account</Link><Link href="/auth?next=/plan" className="btn ghost">Sign in</Link></div></div>;
  const s = plan?.summary, tot = s ? s.proteinG * 4 + s.carbG * 4 + s.fatG * 9 : 1;
  return (
    <div className="stack" style={{ gap: "2rem" }}>
      {plan && s && !edit && <>
        <div className="grid g3">
          <div className="card"><div className="kpi">{s.calories}</div><span className="mute">kcal / day target</span></div>
          <div className="card"><div className="kpi">{s.proteinG}g</div><span className="mute">protein · {s.carbG}g carbs · {s.fatG}g fat</span><div className="macro" style={{ marginTop: ".8rem" }}><i style={{ flex: s.proteinG * 4 / tot, background: "var(--lime)" }} /><i style={{ flex: s.carbG * 4 / tot, background: "var(--violet)" }} /><i style={{ flex: s.fatG * 9 / tot, background: "var(--coral)" }} /></div></div>
          <div className="card"><div className="kpi">{s.waterL}L</div><span className="mute">water · BMI {s.bmi} · BMR {s.bmr}</span></div>
        </div>
        <div className="row between"><div className="row" role="tablist">{(["workout", "diet"] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} className={"chip" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>{t === "workout" ? "🏋️ Weekly workout" : "🥗 Indian meal plan"}</button>)}</div><button className="btn ghost sm" onClick={() => setEdit(true)}>Rebuild plan</button></div>
        {tab === "workout" ? <div className="week">{plan.week.map((d) => <div key={d.day} className={"wk " + d.type}><small className="mute">{d.day}</small><h3 style={{ fontSize: "1.3rem", margin: ".3rem 0" }}>{d.workout}</h3><small className="mute">{d.note}</small>{d.type === "train" && <div style={{ marginTop: ".6rem" }}><Link href="/classes" className="chip">Book →</Link></div>}</div>)}</div>
          : <div className="card" style={{ overflowX: "auto" }}><table><thead><tr><th>Day</th><th>Breakfast</th><th>Lunch</th><th>Snack</th><th>Dinner</th></tr></thead><tbody>{plan.meals.map((m) => <tr key={m.day}><td><b>{m.day.slice(0, 3)}</b></td><td>{m.breakfast}</td><td>{m.lunch}</td><td>{m.snack}</td><td>{m.dinner}</td></tr>)}</tbody></table></div>}
        <div className="card"><h3>Pro tips</h3><ul className="stack mute" style={{ paddingLeft: "1.2rem", marginTop: ".6rem" }}>{plan.tips.map((t) => <li key={t}>{t}</li>)}</ul><p className="mute" style={{ fontSize: ".8rem", marginTop: "1rem" }}>General guidance from standard calorie formulas, not medical advice. Consult a doctor or dietitian for health conditions.</p></div>
      </>}
      {edit && <form onSubmit={submit} className="card stack" style={{ padding: "2rem" }} noValidate>
        <h3>Tell us about you</h3>
        <div className="form2">
          <div className="field"><label htmlFor="goal">Goal</label><select id="goal" name="goal" className="input" defaultValue={v("goal", "weight-loss")}>{GOALS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select></div>
          <div className="field"><label htmlFor="level">Fitness level</label><select id="level" name="level" className="input" defaultValue={v("level", "beginner")}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></div>
          <div className="field"><label htmlFor="dpw">Training days / week</label><select id="dpw" name="daysPerWeek" className="input" defaultValue={v("daysPerWeek", 4)}>{[2, 3, 4, 5, 6, 7].map((n) => <option key={n}>{n}</option>)}</select></div>
          <div className="field"><label htmlFor="diet">Diet</label><select id="diet" name="diet" className="input" defaultValue={v("diet", "veg")}><option value="veg">Vegetarian</option><option value="egg">Eggetarian</option><option value="nonveg">Non-vegetarian</option></select></div>
          <div className="field"><label htmlFor="sex">Sex (for calorie math)</label><select id="sex" name="sex" className="input" defaultValue={v("sex", "female")}><option value="female">Female</option><option value="male">Male</option></select></div>
          <div className="field"><label htmlFor="age">Age</label><input id="age" name="age" type="number" className="input" defaultValue={v("age", 28)} required /></div>
          <div className="field"><label htmlFor="wt">Weight (kg)</label><input id="wt" name="weightKg" type="number" step="0.1" className="input" defaultValue={v("weightKg", 70)} required /></div>
          <div className="field"><label htmlFor="ht">Height (cm)</label><input id="ht" name="heightCm" type="number" className="input" defaultValue={v("heightCm", 165)} required /></div>
        </div>
        {err && <div className="err" role="alert">{err}</div>}
        <div className="row"><button className="btn" disabled={busy}>{busy ? "Building…" : "Build my plan"}</button>{plan && <button type="button" className="btn ghost" onClick={() => setEdit(false)}>Cancel</button>}</div>
      </form>}
    </div>
  );
}
