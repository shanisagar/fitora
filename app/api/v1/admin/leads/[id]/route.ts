import { db } from "@/lib/db";
import { body, fail, isResp, ok, str } from "@/lib/api";
import { requireRole } from "@/lib/guard";
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await requireRole("admin"); if (isResp(a)) return a;
  const status = str((await body(req)).status, 12); if (!["new", "contacted", "converted", "dropped"].includes(status)) return fail("Invalid status.");
  await db().prepare("UPDATE leads SET status=? WHERE id=?").run(status, Number((await params).id)); return ok({ ok: true });
}
