import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies, headers } from "next/headers";
import { db } from "./db";

export const COOKIE = "fitora_session";
const TTL_DAYS = 30;

function secret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET must be set in production");
  const f = path.join(process.cwd(), "data", ".secret");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString("hex"));
  return fs.readFileSync(f, "utf8");
}
const b64 = (s: string | Buffer) => Buffer.from(s).toString("base64url");
const sign = (p: string) => crypto.createHmac("sha256", secret()).update(p).digest("base64url");

export function makeToken(uid: number) {
  const p = b64(JSON.stringify({ uid, exp: Date.now() + TTL_DAYS * 86400000 }));
  return `${p}.${sign(p)}`;
}
export function readToken(tok?: string | null): number | null {
  if (!tok) return null;
  const [p, s] = tok.split(".");
  if (!p || !s) return null;
  const expect = sign(p);
  if (s.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expect))) return null;
  try { const { uid, exp } = JSON.parse(Buffer.from(p, "base64url").toString()); return exp > Date.now() ? uid : null; } catch { return null; }
}

export { hashPassword, verifyPassword } from "./auth-hash";

export type User = { id: number; email: string; name: string; role: string };

/** Resolves the current user from the cookie (web) or Authorization: Bearer (mobile app). */
export async function getUser(): Promise<User | null> {
  const h = await headers();
  const bearer = h.get("authorization")?.replace(/^Bearer\s+/i, "");
  const c = (await cookies()).get(COOKIE)?.value;
  const uid = readToken(bearer || c);
  if (!uid) return null;
  return (await db().prepare("SELECT id,email,name,role FROM users WHERE id=? AND disabled=0").get(uid) as User | undefined) ?? null;
}

export async function setSessionCookie(uid: number) {
  (await cookies()).set(COOKIE, makeToken(uid), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: TTL_DAYS * 86400,
  });
}
export async function clearSessionCookie() { (await cookies()).delete(COOKIE); }

/** Fixed-window rate limiter stored in the database, so it works across serverless instances. Returns false when over the limit. */
export async function rateLimit(key: string, max = 10, windowMs = 60000): Promise<boolean> {
  const now = Date.now();
  const r = await db().prepare(
    "INSERT INTO rate_limits(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN ? - t > ? THEN 1 ELSE n + 1 END, t = CASE WHEN ? - t > ? THEN ? ELSE t END RETURNING n"
  ).get(key, now, now, windowMs, now, windowMs, now);
  if (Math.random() < 0.02) await db().prepare("DELETE FROM rate_limits WHERE t < ?").run(now - 3600000);
  return Number(r?.n ?? 1) <= max;
}
