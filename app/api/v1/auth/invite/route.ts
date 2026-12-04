import { db } from "@/lib/db";
import { hashPassword, makeToken, rateLimit, setSessionCookie } from "@/lib/auth";
import { body, clientIp, fail, ok, str } from "@/lib/api";
import { consumeInvite, lookupInvite } from "@/lib/invites";

export async function GET(req: Request) {
  if (!await rateLimit("inv:" + clientIp(req), 30)) return fail("Too many requests.", 429);
  const i = await lookupInvite(str(new URL(req.url).searchParams.get("token"), 80));
  return i ? ok({ name: i.name, email: i.email, role: i.role }) : fail("This link is invalid or has expired. Ask your admin for a new one.", 404);
}
export async function POST(req: Request) {
  if (!await rateLimit("inv:" + clientIp(req), 10)) return fail("Too many attempts.", 429);
  const b = await body(req); const token = str(b.token, 80), pw = typeof b.password === "string" ? b.password : "";
  const i = await lookupInvite(token); if (!i) return fail("This link is invalid or has expired. Ask your admin for a new one.", 404);
  if (pw.length < 8 || pw.length > 128) return fail("Password must be 8+ characters.");
  await db().prepare("UPDATE users SET pass=? WHERE id=?").run(hashPassword(pw), i.user_id);
  await consumeInvite(token); await setSessionCookie(i.user_id);
  return ok({ user: { id: i.user_id, name: i.name, email: i.email, role: i.role }, token: makeToken(i.user_id) });
}
