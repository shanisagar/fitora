import crypto from "node:crypto";
import { db } from "./db";
const hash = (t: string) => crypto.createHash("sha256").update(t).digest("hex");
const TTL = 72 * 3600 * 1000;

/** One-time set-password link. Only the hash is stored; the raw token is shown to the admin once. */
export async function createInvite(userId: number) {
  const token = crypto.randomBytes(24).toString("base64url");
  await db().prepare("UPDATE invites SET used=1 WHERE user_id=? AND used=0").run(userId);
  await db().prepare("INSERT INTO invites(token_hash,user_id,expires_at) VALUES(?,?,?)").run(hash(token), userId, Date.now() + TTL);
  return { token, path: "/invite/" + token, expiresInHours: 72 };
}
export async function lookupInvite(token: string) {
  const r = await db().prepare("SELECT i.user_id,i.expires_at,i.used,u.name,u.email,u.role,u.disabled FROM invites i JOIN users u ON u.id=i.user_id WHERE i.token_hash=?").get(hash(token)) as { user_id: number; expires_at: number; used: number; name: string; email: string; role: string; disabled: number } | undefined;
  if (!r || r.used || r.expires_at < Date.now() || r.disabled) return null;
  return r;
}
export async function consumeInvite(token: string) { await db().prepare("UPDATE invites SET used=1 WHERE token_hash=?").run(hash(token)); }
