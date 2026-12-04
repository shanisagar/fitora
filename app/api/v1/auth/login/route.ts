import { db } from "@/lib/db";
import { makeToken, rateLimit, setSessionCookie, verifyPassword } from "@/lib/auth";
import { body, clientIp, fail, ok, str } from "@/lib/api";

export async function POST(req: Request) {
  const b = await body(req);
  const email = str(b.email, 120).toLowerCase(), pw = typeof b.password === "string" ? b.password : "";
  if (!await rateLimit(`login:${clientIp(req)}:${email}`, 6)) return fail("Too many attempts. Try again in a minute.", 429);
  const u = await db().prepare("SELECT id,name,email,role,pass,disabled FROM users WHERE email=?").get(email) as { id: number; name: string; email: string; role: string; pass: string; disabled: number } | undefined;
  if (!u || !verifyPassword(pw, u.pass)) return fail("Incorrect email or password.", 401);
  if (u.disabled) return fail("This account has been disabled. Contact support.", 403);
  await setSessionCookie(u.id);
  return ok({ user: { id: u.id, name: u.name, email: u.email, role: u.role }, token: makeToken(u.id) });
}
