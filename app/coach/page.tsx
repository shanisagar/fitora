import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import CoachPanel from "@/components/CoachPanel";
export const metadata: Metadata = { title: "Coach Panel", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Coach() {
  const u = await getUser(); if (!u) redirect("/auth?next=/coach"); if (u.role !== "coach" && u.role !== "admin") notFound();
  return <div className="wrap"><div className="page-head"><span className="eyebrow">{u.role === "admin" ? "All classes" : "Coach panel"}</span><h1 style={{ fontSize: "clamp(3rem,8vw,5rem)", margin: "1rem 0" }}>Hey, <span className="lime">{u.name.split(" ")[0]}</span></h1><p className="lead">Add your stream link before each class and mark attendance afterwards.</p></div><div style={{ paddingBottom: 100 }}><CoachPanel admin={u.role === "admin"} /></div></div>;
}
