import { db } from "@/lib/db";
import { body, fail, isResp, ok, requireUser, str } from "@/lib/api";
import { activeMembership } from "@/lib/membership";
import { parseSid, sessionsFor } from "@/lib/sessions";

export async function GET() {
  const u = await requireUser(); if (isResp(u)) return u;
  const rows = await db().prepare("SELECT template_id t, date d FROM bookings WHERE user_id=? AND date>=date('now','-1 day') ORDER BY date").all(u.id) as unknown as { t: number; d: string }[];
  const out = (await Promise.all(rows.map(async (r) => (await sessionsFor(r.d, 1, u.id)).filter((s) => s.id === r.t && s.status !== "ended")))).flat();
  return ok({ bookings: out.sort((a, b) => a.startsAt - b.startsAt) });
}

export async function POST(req: Request) {
  const u = await requireUser(); if (isResp(u)) return u;
  const p = parseSid(str((await body(req)).sid, 40)); if (!p) return fail("Invalid class.");
  const m = await activeMembership(u.id);
  if (!m) return fail("Start a plan to book classes. Your first month is just ₹19.", 402);
  const s = (await sessionsFor(p.date, 1, u.id)).find((x) => x.id === p.id);
  if (!s) return fail("That class doesn't run on this day.", 404);
  if (s.status === "ended") return fail("That class has already finished.");
  if (s.mine) return ok({ booked: true, already: true });
  if (s.spotsLeft <= 0) return fail("This class is full. Try the next batch.", 409);
  if (!m.unlimited) {
    const c = await db().prepare("SELECT COUNT(*) c FROM bookings WHERE user_id=? AND date=?").get(u.id, p.date) as { c: number };
    if (c.c >= 3) return fail("Spark plan allows 3 classes a day. Upgrade to Burn for unlimited.", 403);
  }
  await db().prepare("INSERT INTO bookings(user_id,template_id,date) VALUES(?,?,?)").run(u.id, p.id, p.date);
  return ok({ booked: true }, 201);
}

export async function DELETE(req: Request) {
  const u = await requireUser(); if (isResp(u)) return u;
  const p = parseSid(str(new URL(req.url).searchParams.get("sid"), 40)); if (!p) return fail("Invalid class.");
  await db().prepare("DELETE FROM bookings WHERE user_id=? AND template_id=? AND date=?").run(u.id, p.id, p.date);
  return ok({ cancelled: true });
}
