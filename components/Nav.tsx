"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import ThemeToggle from "./ThemeToggle";

const LINKS = [["/classes", "Live Classes"], ["/coaches", "Coaches"], ["/plan", "My Plan"], ["/pricing", "Pricing"]];
export default function Nav({ user }: { user: { name: string; role: string } | null }) {
  const path = usePathname(), router = useRouter();
  const [scrolled, setS] = useState(false), [open, setOpen] = useState(false);
  useEffect(() => { const f = () => setS(scrollY > 20); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => setOpen(false), [path]);
  const out = async () => { await api("/auth/logout", { method: "POST", body: {} }); router.push("/"); router.refresh(); };
  return (
    <header className={"nav" + (scrolled || open ? " scrolled" : "")}>
      <div className="wrap">
        <Link href="/" className="logo" aria-label="Corelab home"><i />CORELAB</Link>
        <nav className="links" aria-label="Main">{LINKS.map(([h, l]) => <Link key={h} href={h} className={path === h ? "act" : ""}>{l}</Link>)}{user?.role === "coach" && <Link href="/coach" className={path === "/coach" ? "act" : ""}>Coach Panel</Link>}{user?.role === "admin" && <><Link href="/admin" className={path === "/admin" ? "act" : ""}>Admin</Link><Link href="/coach" className={path === "/coach" ? "act" : ""}>Schedule</Link></>}</nav>
        <div className="row hide-m" style={{ gap: ".7rem" }}>
          <ThemeToggle />
          {user ? <><Link href={user.role === "admin" ? "/admin" : user.role === "coach" ? "/coach" : "/dashboard"} className="btn ghost sm">Hi, {user.name.split(" ")[0]}</Link><button className="btn ghost sm" onClick={out}>Sign out</button></>
            : <><Link href="/auth" className="btn ghost sm">Sign in</Link><Link href="/pricing" className="btn sm">Start for ₹19</Link></>}
        </div>
        <span className="show-m-only"><ThemeToggle /></span>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={open ? "M5 5l14 14M19 5L5 19" : "M3 7h18M3 12h18M3 17h18"} /></svg>
        </button>
      </div>
      {open && <div className="mobile-menu">
        {LINKS.map(([h, l]) => <Link key={h} href={h} className="big">{l}</Link>)}
        {user ? <><Link href={user.role === "admin" ? "/admin" : user.role === "coach" ? "/coach" : "/dashboard"} className="big lime">{user.role === "member" ? "Dashboard" : "Panel"}</Link><button className="btn ghost" onClick={out}>Sign out</button></> : <><Link href="/auth" className="btn ghost">Sign in</Link><Link href="/pricing" className="btn">Start for ₹19</Link></>}
      </div>}
    </header>
  );
}
