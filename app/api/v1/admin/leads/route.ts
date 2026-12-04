import { db } from "@/lib/db";
import { isResp, ok } from "@/lib/api";
import { requireRole } from "@/lib/guard";
export async function GET() { const u = await requireRole("admin"); if (isResp(u)) return u; return ok({ leads: await db().prepare("SELECT id,name,contact,goal,source,status,created_at FROM leads ORDER BY id DESC LIMIT 100").all() }); }
