import { db } from "@/lib/db";
import { body, fail, isResp, ok, str } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { ownedSession } from "@/lib/coachAccess";

export async function POST(req: Request) {
  const u = await requireRole("coach", "admin"); if (isResp(u)) return u;
  const b = await body(req); const s = await ownedSession(u, str(b.sid, 40)); if (!s) return fail("That isn't one of your classes.", 403);
  const r = await db().prepare("UPDATE bookings SET attended=? WHERE template_id=? AND date=? AND user_id=?").run(b.attended ? 1 : 0, s.id, s.date, Number(b.userId));
  return r.changes ? ok({ ok: true }) : fail("Booking not found.", 404);
}
