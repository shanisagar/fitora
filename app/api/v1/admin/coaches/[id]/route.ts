import { db } from "@/lib/db";
import { body, fail, isResp, ok, str } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { createInvite } from "@/lib/invites";
import { audit } from "@/lib/audit";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await requireRole("admin"); if (isResp(a)) return a;
  const id = Number((await params).id); const c = await db().prepare("SELECT * FROM coaches WHERE id=?").get(id) as { id: number; name: string; user_id: number | null } | undefined;
  if (!c) return fail("Coach not found.", 404);
  const b = await body(req);
  if (b.action === "invite") { if (!c.user_id) return fail("This coach has no login. Create a login by adding them as a new coach."); await audit(a, "coach.invite", c.name); return ok({ invite: await createInvite(c.user_id) }); }
  if (typeof b.active === "boolean") {
    await db().prepare("UPDATE coaches SET active=? WHERE id=?").run(b.active ? 1 : 0, id);
    if (c.user_id) await db().prepare("UPDATE users SET disabled=? WHERE id=?").run(b.active ? 0 : 1, c.user_id);
    await audit(a, b.active ? "coach.activate" : "coach.deactivate", c.name);
  }
  for (const f of ["title", "specialty", "bio"] as const) if (typeof b[f] === "string") await db().prepare(`UPDATE coaches SET ${f}=? WHERE id=?`).run(str(b[f], f === "bio" ? 400 : 80), id);
  return ok({ ok: true });
}
