import { db } from "@/lib/db";
import { body, fail, isResp, ok, str } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { audit } from "@/lib/audit";
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await requireRole("admin"); if (isResp(a)) return a;
  const id = (await params).id; const p = await db().prepare("SELECT name,price FROM plans WHERE id=?").get(id) as { name: string; price: number } | undefined;
  if (!p) return fail("Plan not found.", 404);
  const b = await body(req); const price = Number(b.price), name = str(b.name, 30), tagline = str(b.tagline, 80);
  if (!Number.isInteger(price) || price < 1 || price > 100000) return fail("Price must be a whole number between 1 and 100000.");
  if (name.length < 2) return fail("Plan name is required.");
  await db().prepare("UPDATE plans SET price=?,name=?,tagline=? WHERE id=?").run(price, name, tagline, id);
  await audit(a, "plan.update", `${id}: ₹${p.price} -> ₹${price}`); return ok({ ok: true });
}
