import Link from "next/link";
import HeroGlow from "@/components/HeroGlow";
import LiveNow from "@/components/LiveNow";
import Reveal from "@/components/Reveal";
import Counter from "@/components/Counter";
import GoalFinder from "@/components/GoalFinder";
import Timetable from "@/components/Timetable";
import PricingCards from "@/components/PricingCards";
import LeadForm from "@/components/LeadForm";
import { nextSessions, templates } from "@/lib/sessions";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { activeMembership, listPlans } from "@/lib/membership";

export const dynamic = "force-dynamic";
const WORDS = ["ZUMBA", "HIIT", "YOGA", "BOLLYWOOD DANCE", "STRENGTH", "BREATHWORK", "LIVE EVERY DAY"];
const FAQ = [
  ["How do live classes work?", "Book a spot, then join from your phone, laptop or TV at class time. Your coach teaches in real time, and you can ask questions in the chat."],
  ["What if I miss a class?", "Every class is recorded and available to members for 24 hours (Spark) or in the full on-demand library (Burn and Elite)."],
  ["Do I need any equipment?", "No. A mat is nice for yoga, but everything works with just your body and a bit of floor space."],
  ["I'm a complete beginner. Is that OK?", "Absolutely. Every class shows its level, and coaches always demo a low-impact option. Start with Zumba Gold or Lunch Break HIIT."],
  ["Can I cancel my membership?", "Yes, anytime. Memberships don't auto-renew silently, and you only pay when you choose to extend."],
  ["Which payments do you accept?", "UPI, cards and wallets through a secure gateway."],
];

export default async function Home() {
  const user = await getUser();
  const nxt = await nextSessions(3);
  const tplCount = (await templates()).length;
  const coaches = await db().prepare("SELECT * FROM coaches ORDER BY id LIMIT 6").all() as unknown as { id: number; slug: string; name: string; title: string; specialty: string; hue: number; rating: number }[];
  const m = user ? await activeMembership(user.id) : null;
  return (
    <>
      <section className="hero">
        <HeroGlow />
        <div className="wrap hero-grid">
          <div>
            <Reveal><span className="eyebrow">Live batches · 7 AM to 8 PM · every day</span></Reveal>
            <h1 style={{ margin: "1.2rem 0 1.6rem" }}>
              <Reveal delay={0.05}><span>Move like</span></Reveal>
              <Reveal delay={0.15}><span className="outline">it's <span className="lime" style={{ WebkitTextStroke: 0 }}>live.</span></span></Reveal>
            </h1>
            <Reveal delay={0.25}><p className="lead">Zumba, HIIT, Yoga and Bollywood dance with real coaches, in real time, from your living room. No gym. No commute. No excuses. First month just <b className="lime">₹19</b>.</p></Reveal>
            <Reveal delay={0.35}><div className="row" style={{ marginTop: "2rem" }}>
              <Link href="/pricing" className="btn">Start for ₹19 →</Link>
              <Link href="/classes" className="btn ghost">Browse today's classes</Link>
            </div></Reveal>
          </div>
          <Reveal delay={0.3}><LiveNow items={nxt} now={Date.now()} /></Reveal>
        </div>
      </section>

      <div className="marquee" aria-hidden><div>{[...WORDS, ...WORDS, ...WORDS, ...WORDS].map((w, i) => <span key={i}>{w}</span>)}</div></div>

      <section>
        <div className="wrap">
          <Reveal><div className="stats">
            <div className="stat"><Counter to={tplCount} /><span>live batches every day</span></div>
            <div className="stat"><Counter to={6} /><span>certified expert coaches</span></div>
            <div className="stat"><Counter to={13} suffix="h" /><span>of live fitness, daily</span></div>
            <div className="stat"><b>₹19</b><span>to try everything</span></div>
          </div></Reveal>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal><span className="eyebrow">Pick your fight</span><h2 style={{ marginTop: "1rem" }}>What's your <span className="lime">goal?</span></h2></Reveal>
          <GoalFinder />
        </div>
      </section>

      <section style={{ background: "var(--ink2)" }}>
        <div className="wrap">
          <Reveal><span className="eyebrow">How it works</span><h2 style={{ margin: "1rem 0 3rem" }}>Three steps. <span className="outline">Zero friction.</span></h2></Reveal>
          <div className="grid g3">
            {[["01", "Pick a plan", "Start with ₹19. Cancel anytime. No hidden anything."], ["02", "Book your batch", "Choose from 15 live classes a day. Reserve with one tap."], ["03", "Show up & sweat", "Join live, follow your coach, and log your progress."]].map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 0.1}><div className="card" style={{ height: "100%" }}><div className="display lime" style={{ fontSize: "4.5rem" }}>{n}</div><h3>{t}</h3><p className="mute" style={{ marginTop: ".6rem" }}>{d}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <Reveal><span className="eyebrow">Built different</span><h2 style={{ margin: "1rem 0 3rem" }}>Everything you need. <span className="lime">One app.</span></h2></Reveal>
          <div className="grid g3">
            {[["📡", "Real live classes", "Not pre-recorded loops. Your coach sees the room, calls out form and keeps the energy up."], ["🧠", "Smart plan builder", "Tell us your body and goal. Get a weekly workout schedule and an Indian meal plan with macros."], ["📈", "Progress dashboard", "Log weight, water, steps and workouts. Watch your streak and trend lines climb."], ["🎬", "Missed it? Replay", "Every class is recorded so your schedule never gets in the way."], ["🥗", "Desi diet plans", "Veg, egg or non-veg. Dal, roti, poha and paneer, not kale and quinoa-only plans."], ["📱", "Phone, laptop or TV", "Train wherever you are. The Fitora mobile app is on the way too."]].map(([e, t, d], i) => (
              <Reveal key={t} delay={(i % 3) * 0.08}><div className="card" style={{ height: "100%" }}><div style={{ fontSize: "2.2rem" }}>{e}</div><h3 style={{ margin: ".6rem 0" }}>{t}</h3><p className="mute">{d}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: "var(--ink2)" }}>
        <div className="wrap">
          <div className="row between" style={{ marginBottom: "2rem" }}><Reveal><span className="eyebrow">Timetable</span><h2 style={{ marginTop: "1rem" }}>Today's <span className="lime">lineup</span></h2></Reveal><Link href="/classes" className="btn ghost">Full week →</Link></div>
          <Timetable limit={6} styleFilter={false} tabs={false} />
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="row between" style={{ marginBottom: "2.5rem" }}><Reveal><span className="eyebrow">Coaches</span><h2 style={{ marginTop: "1rem" }}>Trained by <span className="outline">the best</span></h2></Reveal><Link href="/coaches" className="btn ghost">Meet everyone →</Link></div>
          <div className="grid g3">
            {coaches.slice(0, 3).map((c, i) => (
              <Reveal key={c.id} delay={i * 0.1}><Link href="/coaches" className="card coach" style={{ display: "block" }}>
                <div className="pic" style={{ background: `linear-gradient(135deg,hsl(${c.hue} 80% 50%),hsl(${(c.hue + 60) % 360} 70% 22%))` }}><b>{c.name[0]}</b></div>
                <div className="body"><h3>{c.name}</h3><p className="mute">{c.specialty}</p></div></Link></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" style={{ background: "var(--ink2)" }}>
        <div className="wrap">
          <Reveal className="center"><span className="eyebrow">Pricing</span><h2 style={{ margin: "1rem 0 3rem" }}>Less than <span className="lime">a samosa a day</span></h2></Reveal>
          <PricingCards plans={await listPlans()} signedIn={!!user} current={m?.plan_id} />
        </div>
      </section>

      <section>
        <div className="wrap" style={{ maxWidth: 860 }}>
          <Reveal><span className="eyebrow">FAQ</span><h2 style={{ margin: "1rem 0 2rem" }}>Questions?</h2></Reveal>
          {FAQ.map(([q, a]) => <details key={q} className="card" style={{ marginBottom: ".8rem", cursor: "pointer" }}><summary style={{ fontWeight: 600, fontSize: "1.1rem", listStyle: "none" }}>{q}</summary><p className="mute" style={{ marginTop: ".8rem" }}>{a}</p></details>)}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap"><div className="card" style={{ padding: "clamp(1.5rem,5vw,4rem)", background: "linear-gradient(135deg,#1b2208,var(--card))", borderColor: "rgba(212,255,58,.3)" }}>
          <h2>Not sure where to start?</h2><p className="lead" style={{ margin: "1rem 0 2rem" }}>Tell us your goal and a coach will call you back with a free recommendation.</p>
          <LeadForm />
        </div></div>
      </section>
    </>
  );
}
