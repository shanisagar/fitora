import { db } from "@/lib/db";
import { isResp, ok } from "@/lib/api";
import { requireRole } from "@/lib/guard";

export async function GET() {
  const u = await requireRole("admin"); if (isResp(u)) return u;
  const one = async (q: string) => Number((await db().prepare(q).get())?.c ?? 0);
  const [members, activeMemberships, revenueInr, bookings, newLeads, orders] = await Promise.all([
    one("SELECT COUNT(*) c FROM users WHERE role='member'"),
    one("SELECT COUNT(DISTINCT user_id) c FROM memberships WHERE ends_at>datetime('now')"),
    one("SELECT COALESCE(SUM(amount),0) c FROM orders WHERE status='paid'"),
    one("SELECT COUNT(*) c FROM bookings"),
    one("SELECT COUNT(*) c FROM leads WHERE status='new'"),
    db().prepare("SELECT o.id,o.plan_id,o.amount,o.status,o.provider,o.created_at,u.name FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC LIMIT 15").all(),
  ]);
  return ok({ members, activeMemberships, revenueInr, bookings, newLeads, orders });
}
