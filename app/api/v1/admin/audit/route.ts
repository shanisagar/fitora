import { db } from "@/lib/db";
import { isResp, ok } from "@/lib/api";
import { requireRole } from "@/lib/guard";
export async function GET() { const u = await requireRole("admin"); if (isResp(u)) return u; return ok({ log: await db().prepare("SELECT id,actor_name,action,detail,created_at FROM audit_log ORDER BY id DESC LIMIT 100").all() }); }
