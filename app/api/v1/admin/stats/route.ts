import { db } from "@/lib/db";
import { isResp, ok } from "@/lib/api";
import { requireRole } from "@/lib/guard";

export async function GET() {
  const u = await requireRole("admin"); if (isResp(u)) return u;
  const one = (q: string) => (db().prepare(q).get() as { c: number }).c;
  return ok({
    members: one("SELECT COUNT(*) c FROM users WHERE role='member'"),
    activeMemberships: one("SELECT COUNT(DISTINCT user_id) c FROM memberships WHERE ends_at>datetime('now')"),
    revenueInr: one("SELECT COALESCE(SUM(amount),0) c FROM orders WHERE status='paid'"),
    bookings: one("SELECT COUNT(*) c FROM bookings"),
    newLeads: one("SELECT COUNT(*) c FROM leads WHERE status='new'"),
    orders: db().prepare("SELECT o.id,o.plan_id,o.amount,o.status,o.provider,o.created_at,u.name FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC LIMIT 15").all(),
  });
}
