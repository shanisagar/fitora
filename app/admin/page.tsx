import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Admin() {
  const u = await getUser(); if (!u) redirect("/auth?next=/admin"); if (u.role !== "admin") notFound();
  return <div className="wrap"><div className="page-head"><span className="eyebrow">Admin</span><h1 style={{ fontSize: "clamp(3rem,8vw,5rem)", margin: "1rem 0" }}>Control <span className="lime">room</span></h1></div><div style={{ paddingBottom: 100 }}><AdminPanel /></div></div>;
}
