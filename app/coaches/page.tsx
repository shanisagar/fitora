import type { Metadata } from "next";
import { db } from "@/lib/db";
import Reveal from "@/components/Reveal";
import { templates } from "@/lib/sessions";
export const metadata: Metadata = { title: "Coaches", description: "Meet Fitora's certified coaches for HIIT, Yoga, Zumba, Dance, Strength and Mindfulness." };
type C = { id: number; name: string; title: string; specialty: string; bio: string; years: number; rating: number; hue: number; certs: string };
export default async function Coaches() {
  const cs = (await db().prepare("SELECT * FROM coaches ORDER BY id").all()) as unknown as C[];
  const tpl = await templates();
  return (
    <div className="wrap"><div className="page-head"><Reveal><span className="eyebrow">The team</span><h1 style={{ fontSize: "clamp(3rem,9vw,7rem)", margin: "1rem 0" }}>Coaches who <span className="outline">care</span></h1><p className="lead">Certified, experienced and relentlessly encouraging. Every coach is vetted before they teach a single live class.</p></Reveal></div>
      <div className="grid g3" style={{ paddingBottom: 100 }}>
        {cs.map((c, i) => (
          <Reveal key={c.id} delay={(i % 3) * 0.08}><article className="card coach" style={{ height: "100%" }}>
            <div className="pic" style={{ background: `linear-gradient(135deg,hsl(${c.hue} 80% 50%),hsl(${(c.hue + 60) % 360} 70% 22%))` }}><b>{c.name[0]}</b></div>
            <div className="body stack"><div className="row between"><h3>{c.name}</h3><span className="chip">★ {c.rating.toFixed(1)}</span></div>
              <p className="lime" style={{ fontWeight: 600 }}>{c.title}</p><p className="mute">{c.bio}</p>
              <div className="row" style={{ gap: ".4rem" }}><span className="chip">{c.years} yrs</span><span className="chip">{c.certs}</span></div>
              <p className="mute" style={{ fontSize: ".85rem" }}>Teaches: {tpl.filter((t) => t.coach_id === c.id).map((t) => t.title).join(" · ")}</p></div>
          </article></Reveal>
        ))}
      </div></div>
  );
}
