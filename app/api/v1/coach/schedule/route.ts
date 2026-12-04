import { db } from "@/lib/db";
import { isResp, ok } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { sessionsFor } from "@/lib/sessions";
import { addDays, istDateStr } from "@/lib/time";
export const dynamic = "force-dynamic";

export async function GET() {
  const u = await requireRole("coach", "admin"); if (isResp(u)) return u;
  const mine = (await db().prepare("SELECT id FROM coaches WHERE user_id=?").get(u.id) as { id: number } | undefined)?.id;
  const from = istDateStr();
  const links = await db().prepare("SELECT template_id t,date d,url FROM session_links WHERE date>=? AND date<=?").all(from, addDays(from, 6)) as unknown as { t: number; d: string; url: string }[];
  const lm = new Map(links.map((l) => [`${l.t}|${l.d}`, l.url]));
  const list = (await sessionsFor(from, 7)).filter((s) => u.role === "admin" ? true : s.coach_id === mine);
  const real = await db().prepare("SELECT template_id t,date d,COUNT(*) c FROM bookings WHERE date>=? GROUP BY template_id,date").all(from) as unknown as { t: number; d: string; c: number }[];
  const rm = new Map(real.map((r) => [`${r.t}|${r.d}`, r.c]));
  return ok({ sessions: list.filter((s) => s.status !== "ended").map((s) => ({ sid: s.sid, title: s.title, style: s.style, date: s.date, startsAt: s.startsAt, endsAt: s.endsAt, coach_name: s.coach_name, status: s.status, registered: rm.get(`${s.id}|${s.date}`) ?? 0, link: lm.get(`${s.id}|${s.date}`) ?? "" })) });
}
