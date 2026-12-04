import { db } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import { getUser } from "@/lib/auth";

export async function GET() {
  const u = await getUser();
  if (!u || u.role !== "admin") return fail("Forbidden", 403);
  const one = (q: string) => (db().prepare(q).get() as { c: number }).c;
  return ok({
    members: one("SELECT COUNT(*) c FROM users"),
    activeMemberships: one("SELECT COUNT(DISTINCT user_id) c FROM memberships WHERE ends_at>datetime('now')"),
    revenueInr: one("SELECT COALESCE(SUM(amount),0) c FROM orders WHERE status='paid'"),
    bookings: one("SELECT COUNT(*) c FROM bookings"),
    leads: db().prepare("SELECT name,contact,goal,source,created_at FROM leads ORDER BY id DESC LIMIT 25").all(),
  });
}
