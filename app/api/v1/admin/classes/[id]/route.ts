import { db } from "@/lib/db";
import { body, fail, isResp, ok } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { parseClass } from "@/lib/classes";
import { audit } from "@/lib/audit";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await requireRole("admin"); if (isResp(a)) return a;
  const id = Number((await params).id); const old = await db().prepare("SELECT title FROM templates WHERE id=?").get(id) as { title: string } | undefined;
  if (!old) return fail("Class not found.", 404);
  const b = await body(req);
  if (typeof b.active === "boolean" && Object.keys(b).length === 1) { await db().prepare("UPDATE templates SET active=? WHERE id=?").run(b.active ? 1 : 0, id); await audit(a, b.active ? "class.resume" : "class.pause", old.title); return ok({ ok: true }); }
  const c = parseClass(b); if (typeof c === "string") return fail(c);
  if (!await db().prepare("SELECT 1 FROM coaches WHERE id=?").get(c.coach_id)) return fail("Coach not found.");
  await db().prepare("UPDATE templates SET title=?,style=?,coach_id=?,time=?,duration=?,level=?,goal=?,capacity=?,days=?,blurb=?,calories=? WHERE id=?")
    .run(c.title, c.style, c.coach_id, c.time, c.duration, c.level, c.goal, c.capacity, c.days, c.blurb, c.calories, id);
  await audit(a, "class.update", c.title); return ok({ ok: true });
}
