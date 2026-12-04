import { db } from "@/lib/db";
import { body, emailOk, fail, isResp, ok, str } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { hashPassword } from "@/lib/auth-hash";
import { createInvite } from "@/lib/invites";
import { audit } from "@/lib/audit";
import crypto from "node:crypto";

export async function GET() {
  const u = await requireRole("admin"); if (isResp(u)) return u;
  return ok({ coaches: await db().prepare("SELECT c.id,c.name,c.title,c.specialty,c.bio,c.years,c.certs,c.active,c.user_id,u.email,u.disabled,CASE WHEN c.photo IS NULL THEN 0 ELSE 1 END has_photo,c.photo_v FROM coaches c LEFT JOIN users u ON u.id=c.user_id ORDER BY c.id").all() });
}
export async function POST(req: Request) {
  const a = await requireRole("admin"); if (isResp(a)) return a;
  const b = await body(req);
  const name = str(b.name, 80), email = str(b.email, 120).toLowerCase(), title = str(b.title, 60) || "Coach", specialty = str(b.specialty, 80), bio = str(b.bio, 400), years = Math.min(60, Math.max(0, Number(b.years) || 1));
  if (name.length < 2) return fail("Coach name is required."); if (!emailOk(email)) return fail("Enter a valid email.");
  if (await db().prepare("SELECT 1 FROM users WHERE email=?").get(email)) return fail("A user with this email already exists.", 409);
  const uid = Number((await db().prepare("INSERT INTO users(email,name,pass,role) VALUES(?,?,?,'coach')").run(email, name, hashPassword(crypto.randomBytes(24).toString("hex")))).lastInsertRowid);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + uid;
  const cid = Number((await db().prepare("INSERT INTO coaches(slug,name,title,specialty,bio,years,rating,hue,certs,user_id) VALUES(?,?,?,?,?,?,5.0,?,?,?)").run(slug, name, title, specialty, bio, years, Math.floor(Math.random() * 360), "", uid)).lastInsertRowid);
  await audit(a, "coach.create", `${name} <${email}>`);
  return ok({ id: cid, invite: await createInvite(uid) }, 201);
}
