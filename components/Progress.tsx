"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, toast } from "@/lib/client";

type L = { date: string; weight: number | null; water: number | null; steps: number | null; workouts: number | null };
function Spark({ data, color = "var(--lime)" }: { data: number[]; color?: string }) {
  if (data.length < 2) return <p className="mute" style={{ fontSize: ".85rem" }}>Log on 2+ days to see your trend.</p>;
  const w = 300, h = 90, min = Math.min(...data), max = Math.max(...data), r = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 8 - ((v - min) / r) * (h - 16)]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  return <svg className="spark" viewBox={`0 0 ${w} ${h}`} width="100%" height="90" role="img" aria-label="Trend chart"><defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
    <path className="area" d={`${d} L${w} ${h} L0 ${h} Z`} /><path d={d} style={{ stroke: color }} /><circle cx={pts.at(-1)![0]} cy={pts.at(-1)![1]} r="4.5" fill={color} /></svg>;
}

export default function Progress() {
  const [logs, setLogs] = useState<L[] | null>(null), [today, setToday] = useState(""), [busy, setBusy] = useState(false);
  const load = useCallback(async () => { const r = await api<{ logs: L[]; today: string }>("/logs"); if (r.ok) { setLogs(r.data.logs); setToday(r.data.today); } }, []);
  useEffect(() => { load(); }, [load]);
  const t = logs?.find((l) => l.date === today);
  const weights = useMemo(() => (logs ?? []).filter((l) => l.weight).map((l) => l.weight!), [logs]);
  const streak = useMemo(() => {
    if (!today) return 0;
    const set = new Set((logs ?? []).filter((l) => (l.workouts ?? 0) > 0).map((l) => l.date)); let n = 0; const d = new Date(today + "T00:00:00Z");
    if (!set.has(today)) d.setUTCDate(d.getUTCDate() - 1);
    while (set.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() - 1); } return n;
  }, [logs, today]);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await api("/logs", { body: f }); setBusy(false);
    if (r.ok) { toast("Saved. Keep going! 💪"); load(); } else toast(r.data.error ?? "Could not save.");
  }
  if (!logs) return <div className="skeleton" style={{ height: 300 }} />;
  const delta = weights.length > 1 ? weights.at(-1)! - weights[0] : 0;
  return (
    <div className="stack">
      <div className="row between"><h3>Progress</h3><span className="chip">🔥 {streak}-day streak</span></div>
      <div className="grid" style={{ gridTemplateColumns: "repeat(3,1fr)", gap: ".8rem" }}>
        <div><div className="kpi">{t?.workouts ?? 0}</div><small className="mute">workouts today</small></div>
        <div><div className="kpi">{((t?.water ?? 0) / 1000).toFixed(1)}<small style={{ fontSize: "1rem" }}>L</small></div><small className="mute">water</small></div>
        <div><div className="kpi">{(t?.steps ?? 0).toLocaleString("en-IN")}</div><small className="mute">steps</small></div>
      </div>
      <div><div className="row between"><small className="mute">Weight trend (kg)</small>{weights.length > 1 && <small style={{ color: delta <= 0 ? "var(--lime)" : "var(--coral)" }}>{delta > 0 ? "+" : ""}{delta.toFixed(1)} kg</small>}</div><Spark data={weights} /></div>
      <form onSubmit={save} className="stack" style={{ borderTop: "1px solid var(--line)", paddingTop: "1rem" }}>
        <small className="mute">Log today (leave blank to keep existing)</small>
        <div className="form2">
          <div className="field"><label htmlFor="w">Weight (kg)</label><input id="w" name="weight" type="number" step="0.1" min="25" max="300" className="input" placeholder={t?.weight?.toString() ?? ""} /></div>
          <div className="field"><label htmlFor="wa">Water (ml)</label><input id="wa" name="water" type="number" min="0" max="20000" step="250" className="input" placeholder={t?.water?.toString() ?? ""} /></div>
          <div className="field"><label htmlFor="s">Steps</label><input id="s" name="steps" type="number" min="0" max="200000" className="input" placeholder={t?.steps?.toString() ?? ""} /></div>
          <div className="field"><label htmlFor="wo">Workouts</label><input id="wo" name="workouts" type="number" min="0" max="10" className="input" placeholder={t?.workouts?.toString() ?? ""} /></div>
        </div>
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save today's log"}</button>
      </form>
    </div>
  );
}
