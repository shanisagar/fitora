import { db } from "@/lib/db";
import { hashPassword, makeToken, rateLimit, setSessionCookie } from "@/lib/auth";
import { body, clientIp, emailOk, fail, ok, str } from "@/lib/api";

export async function POST(req: Request) {
  if (!rateLimit("signup:" + clientIp(req), 8)) return fail("Too many attempts. Try again in a minute.", 429);
  const b = await body(req);
  const name = str(b.name, 80), email = str(b.email, 120).toLowerCase(), pw = typeof b.password === "string" ? b.password : "";
  if (name.length < 2) return fail("Please enter your name.");
  if (!emailOk(email)) return fail("Enter a valid email.");
  if (pw.length < 8 || pw.length > 128) return fail("Password must be 8+ characters.");
  if (db().prepare("SELECT 1 FROM users WHERE email=?").get(email)) return fail("An account with this email already exists. Sign in instead.", 409);
  const role = process.env.ADMIN_EMAIL && process.env.ADMIN_EMAIL.toLowerCase() === email ? "admin" : "member";
  const r = db().prepare("INSERT INTO users(email,name,pass,role) VALUES(?,?,?,?)").run(email, name, hashPassword(pw), role);
  const id = Number(r.lastInsertRowid);
  await setSessionCookie(id);
  return ok({ user: { id, name, email, role }, token: makeToken(id) }, 201);
}
