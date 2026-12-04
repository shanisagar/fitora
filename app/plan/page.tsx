import type { Metadata } from "next";
import PlanBuilder from "@/components/PlanBuilder";
import Reveal from "@/components/Reveal";
import { getUser } from "@/lib/auth";
export const metadata: Metadata = { title: "Workout & Indian Diet Plan Builder", description: "Get a personalised weekly workout schedule and Indian meal plan with calories and macros." };
export const dynamic = "force-dynamic";
export default async function Plan() {
  const u = await getUser();
  return <div className="wrap"><div className="page-head"><Reveal><span className="eyebrow">Smart plan</span><h1 style={{ fontSize: "clamp(3rem,9vw,7rem)", margin: "1rem 0" }}>Your plan, <span className="lime">your body</span></h1><p className="lead">Calories, macros, a weekly class schedule and a desi meal plan built around your goal and diet.</p></Reveal></div><div style={{ paddingBottom: 100 }}><PlanBuilder signedIn={!!u} /></div></div>;
}
