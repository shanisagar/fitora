import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getUser } from "@/lib/auth";
export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";
export default async function Auth() {
  const u = await getUser(); if (u) redirect(u.role === "admin" ? "/admin" : u.role === "coach" ? "/coach" : "/dashboard");
  return (
    <div className="wrap" style={{ display: "grid", placeItems: "center", minHeight: "100svh", paddingTop: 100, paddingBottom: 60 }}>
      <div style={{ width: "min(460px,100%)" }} className="stack"><div className="center"><span className="eyebrow">Welcome</span><h1 style={{ fontSize: "4rem", margin: ".6rem 0" }}>Let's <span className="lime">go</span></h1></div>
        <Suspense><AuthForm /></Suspense></div></div>
  );
}
