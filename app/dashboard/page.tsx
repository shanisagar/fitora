import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { activeMembership } from "@/lib/membership";
import MyBookings from "@/components/MyBookings";
import Progress from "@/components/Progress";
export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const u = await getUser(); if (!u) redirect("/auth?next=/dashboard");
  const m = await activeMembership(u.id);
  return (
    <div className="wrap"><div className="page-head"><span className="eyebrow">Dashboard</span><h1 style={{ fontSize: "clamp(3rem,8vw,6rem)", margin: "1rem 0" }}>Hey, <span className="lime">{u.name.split(" ")[0]}</span></h1></div>
      <div className="dash" style={{ paddingBottom: 100 }}>
        <div className="card c4 stack"><span className="eyebrow">Membership</span>
          {m ? <><div className="display" style={{ fontSize: "3rem" }}>{m.plan_name}</div><p className="mute">{m.daysLeft} days left · valid till {new Date(m.ends_at.replace(" ", "T") + "Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p><Link href="/pricing" className="btn ghost sm">Extend / upgrade</Link></>
            : <><p className="mute">No active plan. Start with ₹19 and unlock every live class.</p><Link href="/pricing" className="btn">Start for ₹19</Link></>}
          <Link href="/plan" className="btn ghost sm" style={{ marginTop: ".5rem" }}>🧠 My workout &amp; diet plan</Link></div>
        <div className="card c8"><MyBookings /></div>
        <div className="card c12"><Progress /></div>
      </div></div>
  );
}
