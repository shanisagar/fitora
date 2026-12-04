import { db } from "./db";
import type { User } from "./auth";
import { parseSid } from "./sessions";

/** Returns the template id+date if this user may manage that session (own class for coaches, any for admins). */
export async function ownedSession(u: User, sid: string) {
  const p = parseSid(sid); if (!p) return null;
  const t = await db().prepare("SELECT t.id,t.coach_id,t.days FROM templates t WHERE t.id=?").get(p.id) as { id: number; coach_id: number; days: string } | undefined;
  if (!t) return null;
  if (u.role !== "admin") {
    const c = await db().prepare("SELECT id FROM coaches WHERE user_id=?").get(u.id) as { id: number } | undefined;
    if (!c || c.id !== t.coach_id) return null;
  }
  return { id: t.id, date: p.date };
}
