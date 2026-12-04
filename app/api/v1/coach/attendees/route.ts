import { db } from "@/lib/db";
import { fail, isResp, ok, str } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { ownedSession } from "@/lib/coachAccess";

export async function GET(req: Request) {
  const u = await requireRole("coach", "admin"); if (isResp(u)) return u;
  const s = await ownedSession(u, str(new URL(req.url).searchParams.get("sid"), 40)); if (!s) return fail("That isn't one of your classes.", 403);
  // names only: coaches never see member emails
  return ok({ attendees: await db().prepare("SELECT u.id,u.name,b.attended FROM bookings b JOIN users u ON u.id=b.user_id WHERE b.template_id=? AND b.date=? ORDER BY u.name").all(s.id, s.date) });
}
