import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Admin() {
  const u = await getUser(); if (!u || u.role !== "admin") notFound();
  const n = (q: string) => (db().prepare(q).get() as { c: number }).c;
  const k = [["Members", n("SELECT COUNT(*) c FROM users")], ["Active plans", n("SELECT COUNT(DISTINCT user_id) c FROM memberships WHERE ends_at>datetime('now')")], ["Revenue ₹", n("SELECT COALESCE(SUM(amount),0) c FROM orders WHERE status='paid'")], ["Bookings", n("SELECT COUNT(*) c FROM bookings")]];
  const leads = db().prepare("SELECT name,contact,goal,source,created_at FROM leads ORDER BY id DESC LIMIT 50").all() as unknown as { name: string; contact: string; goal: string; source: string; created_at: string }[];
  return <div className="wrap"><div className="page-head"><span className="eyebrow">Admin</span><h1 style={{ fontSize: "4rem", margin: "1rem 0" }}>Control room</h1></div>
    <div className="grid g3" style={{ marginBottom: "1.5rem" }}>{k.map(([l, v]) => <div key={l as string} className="card"><div className="kpi">{(v as number).toLocaleString("en-IN")}</div><span className="mute">{l}</span></div>)}</div>
    <div className="card" style={{ marginBottom: 100, overflowX: "auto" }}><h3 style={{ marginBottom: "1rem" }}>Leads</h3><table><thead><tr><th>Name</th><th>Contact</th><th>Goal</th><th>Source</th><th>When (UTC)</th></tr></thead><tbody>{leads.map((l, i) => <tr key={i}><td>{l.name}</td><td>{l.contact}</td><td>{l.goal}</td><td>{l.source}</td><td>{l.created_at}</td></tr>)}{!leads.length && <tr><td colSpan={5} className="mute">No leads yet.</td></tr>}</tbody></table></div></div>;
}
