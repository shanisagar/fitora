import type { Metadata } from "next";
import PricingCards from "@/components/PricingCards";
import Reveal from "@/components/Reveal";
import { getUser } from "@/lib/auth";
import { activeMembership, listPlans } from "@/lib/membership";
export const metadata: Metadata = { title: "Pricing", description: "Start Corelab for ₹19. Unlimited live classes, workout and diet plans from ₹299/month." };
export const dynamic = "force-dynamic";
export default async function Pricing() {
  const u = await getUser(); const m = u ? await activeMembership(u.id) : null;
  return (
    <div className="wrap"><div className="page-head center"><Reveal><span className="eyebrow">Pricing</span><h1 style={{ fontSize: "clamp(3rem,9vw,7rem)", margin: "1rem 0" }}>Pay <span className="lime">less.</span> Sweat more.</h1>
      <p className="lead" style={{ margin: "0 auto" }}>{m ? <>You're on <b className="lime">{m.plan_name}</b> · {m.daysLeft} days left. Extend anytime.</> : "Every plan includes all live classes and expert coaches. Cancel anytime."}</p></Reveal></div>
      <div style={{ paddingBottom: 100 }}><PricingCards plans={await listPlans()} signedIn={!!u} current={m?.plan_id} /></div></div>
  );
}
