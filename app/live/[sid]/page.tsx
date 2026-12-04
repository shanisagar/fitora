import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseSid, sessionsFor } from "@/lib/sessions";
import LiveRoom from "@/components/LiveRoom";
export const metadata: Metadata = { title: "Live Room" };
export const dynamic = "force-dynamic";
export default async function Live({ params }: { params: Promise<{ sid: string }> }) {
  const { sid } = await params;
  const u = await getUser(); if (!u) redirect(`/auth?next=/live/${sid}`);
  const p = parseSid(sid); if (!p) notFound();
  const s = sessionsFor(p.date, 1, u.id).find((x) => x.id === p.id); if (!s) notFound();
  if (!s.mine) return <div className="wrap page-head center stack"><h1 style={{ fontSize: "3rem" }}>Book this class first</h1><Link href="/classes" className="btn">Back to timetable</Link></div>;
  return <LiveRoom s={{ title: s.title, coach: s.coach_name, style: s.style, startsAt: s.startsAt, endsAt: s.endsAt, blurb: s.blurb, level: s.level, joinUrl: (db().prepare("SELECT join_url FROM templates WHERE id=?").get(p.id) as { join_url: string | null }).join_url }} />;
}
