import { db } from "@/lib/db";
import { body, fail, isResp, ok } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { parseProfile } from "@/lib/coachProfile";
import { audit } from "@/lib/audit";
import type { User } from "@/lib/auth";

/** Coaches may only touch their own profile. Admins must name a coachId. */
async function resolveCoachId(u: User, raw: unknown): Promise<number | string> {
  if (u.role === "admin") {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : "Choose a coach.";
  }
  const own = (await db().prepare("SELECT id FROM coaches WHERE user_id=?").get(u.id)) as { id: number } | undefined;
  if (!own) return "No coach profile is linked to your account.";
  if (raw !== undefined && raw !== null && raw !== "" && Number(raw) !== own.id) return "forbidden";
  return own.id;
}

export async function GET(req: Request) {
  const u = await requireRole("coach", "admin"); if (isResp(u)) return u;
  const id = await resolveCoachId(u, new URL(req.url).searchParams.get("coachId")); if (typeof id === "string") return fail(id === "forbidden" ? "You can only edit your own profile." : id, id === "forbidden" ? 403 : 400);
  const c = await db().prepare("SELECT id,name,title,specialty,bio,certs,years,rating,hue,CASE WHEN photo IS NULL THEN 0 ELSE 1 END has_photo,photo_v FROM coaches WHERE id=?").get(id);
  return c ? ok({ profile: c }) : fail("Coach not found.", 404);
}

export async function PUT(req: Request) {
  const u = await requireRole("coach", "admin"); if (isResp(u)) return u;
  const b = await body(req);
  const id = await resolveCoachId(u, b.coachId); if (typeof id === "string") return fail(id === "forbidden" ? "You can only edit your own profile." : id, id === "forbidden" ? 403 : 400);
  const c = (await db().prepare("SELECT name FROM coaches WHERE id=?").get(id)) as { name: string } | undefined; if (!c) return fail("Coach not found.", 404);
  const p = parseProfile(b); if (typeof p === "string") return fail(p);
  await db().prepare("UPDATE coaches SET title=?,specialty=?,bio=?,certs=?,years=? WHERE id=?").run(p.title, p.specialty, p.bio, p.certs, p.years, id);
  if (p.photo !== undefined) {
    await db().prepare("UPDATE coaches SET photo=?, photo_v=photo_v+1 WHERE id=?").run(p.photo ? p.photo.toString("base64") : null, id);
    await audit(u, p.photo ? "coach.photo_set" : "coach.photo_removed", c.name);
  }
  if (u.role === "admin") await audit(u, "coach.profile_edit", c.name);
  return ok({ ok: true });
}
