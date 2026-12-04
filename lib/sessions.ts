import { db } from "./db";
import { addDays, istDateStr, istNow, startMs, weekday } from "./time";

export type Tpl = {
  id: number; slug: string; title: string; style: string; coach_id: number; coach_name: string; time: string;
  duration: number; level: string; goal: string; capacity: number; days: string; blurb: string; calories: number; join_url: string | null;
};
export type Session = Tpl & { sid: string; date: string; startsAt: number; endsAt: number; status: "upcoming" | "live" | "ended"; booked: number; spotsLeft: number; mine: boolean };

export async function templates(): Promise<Tpl[]> {
  return await db().prepare("SELECT t.id,t.slug,t.title,t.style,t.coach_id,t.time,t.duration,t.level,t.goal,t.capacity,t.days,t.blurb,t.calories, NULL join_url, c.name coach_name FROM templates t JOIN coaches c ON c.id=t.coach_id WHERE t.active=1 AND c.active=1 ORDER BY t.time").all() as unknown as Tpl[];
}

// Deterministic "community" base count so classes feel alive, plus real bookings on top.
function baseBooked(tplId: number, date: string, cap: number) {
  let h = 2166136261;
  for (const ch of `${tplId}|${date}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return Math.floor(((h >>> 0) % 1000) / 1000 * cap * 0.72);
}

export async function sessionsFor(from: string, days: number, userId?: number, now = Date.now()): Promise<Session[]> {
  const tpls = await templates();
  const counts = await db().prepare("SELECT template_id t, date d, COUNT(*) c FROM bookings WHERE date>=? AND date<=? GROUP BY template_id, date")
    .all(from, addDays(from, days - 1)) as unknown as { t: number; d: string; c: number }[];
  const cmap = new Map(counts.map((x) => [`${x.t}|${x.d}`, x.c]));
  const mine = new Set<string>();
  if (userId) for (const b of await db().prepare("SELECT template_id t, date d FROM bookings WHERE user_id=? AND date>=?").all(userId, from) as unknown as { t: number; d: string }[]) mine.add(`${b.t}|${b.d}`);
  const out: Session[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    for (const t of tpls) {
      if (!t.days.includes(String(weekday(date)))) continue;
      const s = startMs(date, t.time), e = s + t.duration * 60000;
      const booked = Math.min(t.capacity, baseBooked(t.id, date, t.capacity) + (cmap.get(`${t.id}|${date}`) ?? 0));
      out.push({ ...t, sid: `${t.id}_${date}`, date, startsAt: s, endsAt: e, booked, spotsLeft: t.capacity - booked, mine: mine.has(`${t.id}|${date}`), status: now >= e ? "ended" : now >= s ? "live" : "upcoming" });
    }
  }
  return out.sort((a, b) => a.startsAt - b.startsAt);
}

export function parseSid(sid: string) {
  const m = /^(\d+)_(\d{4}-\d{2}-\d{2})$/.exec(sid);
  return m ? { id: Number(m[1]), date: m[2] } : null;
}

export async function nextSessions(n = 3, userId?: number) {
  const today = istDateStr();
  return (await sessionsFor(today, 2, userId)).filter((s) => s.status !== "ended").slice(0, n);
}
export { istNow };

export async function sessionLink(templateId: number, date: string): Promise<string | null> {
  const r = await db().prepare("SELECT url FROM session_links WHERE template_id=? AND date=?").get(templateId, date) as { url: string } | undefined;
  return r?.url ?? null;
}
