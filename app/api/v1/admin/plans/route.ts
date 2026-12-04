import { db } from "@/lib/db";
import { isResp, ok } from "@/lib/api";
import { requireRole } from "@/lib/guard";
export async function GET() { const u = await requireRole("admin"); if (isResp(u)) return u; return ok({ plans: await db().prepare("SELECT id,name,tagline,price,period,days FROM plans ORDER BY sort").all() }); }
