import { db } from "@/lib/db";
import { body, fail, isResp, ok, str } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { createInvite } from "@/lib/invites";
import { grantMembership } from "@/lib/payments";
import { audit } from "@/lib/audit";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await requireRole("admin"); if (isResp(a)) return a;
  const id = Number((await params).id);
  const t = await db().prepare("SELECT id,name,email,role FROM users WHERE id=?").get(id) as { id: number; name: string; email: string; role: string } | undefined;
  if (!t) return fail("User not found.", 404);
  const b = await body(req), act = str(b.action, 20), who = `${t.name} <${t.email}>`;
  if (act === "grant") {
    const plan = str(b.planId, 20); if (!await db().prepare("SELECT 1 FROM plans WHERE id=?").get(plan)) return fail("Unknown plan.");
    await grantMembership(id, plan, "admin_grant"); await audit(a, "member.grant", `${plan} -> ${who}`); return ok({ ok: true });
  }
  if (act === "reset") { await audit(a, "member.reset_link", who); return ok({ invite: await createInvite(id) }); }
  if (id === a.id && (act === "disable" || act === "role")) return fail("You can't do that to your own account.", 403);
  if (act === "disable" || act === "enable") { await db().prepare("UPDATE users SET disabled=? WHERE id=?").run(act === "disable" ? 1 : 0, id); await audit(a, "member." + act, who); return ok({ ok: true }); }
  if (act === "role") {
    const role = str(b.role, 10); if (!["member", "coach", "admin"].includes(role)) return fail("Invalid role.");
    if (role === "coach" && !await db().prepare("SELECT 1 FROM coaches WHERE user_id=?").get(id)) return fail("To make someone a coach, create them from the Coaches tab so they get a coach profile.");
    await db().prepare("UPDATE users SET role=? WHERE id=?").run(role, id); await audit(a, "member.role", `${role} -> ${who}`); return ok({ ok: true });
  }
  return fail("Unknown action.");
}
