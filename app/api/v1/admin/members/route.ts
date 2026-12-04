import { db } from "@/lib/db";
import { isResp, ok, str } from "@/lib/api";
import { requireRole } from "@/lib/guard";

export async function GET(req: Request) {
  const u = await requireRole("admin"); if (isResp(u)) return u;
  const q = "%" + str(new URL(req.url).searchParams.get("q"), 60).replace(/[%_]/g, "") + "%";
  const rows = await db().prepare(`SELECT u.id,u.name,u.email,u.role,u.disabled,u.created_at,
    (SELECT p.name FROM memberships m JOIN plans p ON p.id=m.plan_id WHERE m.user_id=u.id AND m.ends_at>datetime('now') ORDER BY m.ends_at DESC LIMIT 1) plan,
    (SELECT MAX(ends_at) FROM memberships m WHERE m.user_id=u.id) plan_ends,
    (SELECT COUNT(*) FROM bookings b WHERE b.user_id=u.id) bookings
    FROM users u WHERE u.name LIKE ? OR u.email LIKE ? ORDER BY u.id DESC LIMIT 100`).all(q, q);
  return ok({ members: rows });
}
