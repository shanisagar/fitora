import { db } from "./db";

export type Membership = { plan_id: string; plan_name: string; ends_at: string; daysLeft: number; unlimited: boolean };
export async function activeMembership(userId: number): Promise<Membership | null> {
  const r = await db().prepare(`SELECT m.plan_id, p.name plan_name, m.ends_at FROM memberships m JOIN plans p ON p.id=m.plan_id
    WHERE m.user_id=? AND m.ends_at > datetime('now') ORDER BY m.ends_at DESC LIMIT 1`).get(userId) as { plan_id: string; plan_name: string; ends_at: string } | undefined;
  if (!r) return null;
  const daysLeft = Math.max(0, Math.ceil((new Date(r.ends_at.replace(" ", "T") + "Z").getTime() - Date.now()) / 86400000));
  return { ...r, daysLeft, unlimited: r.plan_id !== "spark" };
}
export async function listPlans() {
  return ((await db().prepare("SELECT * FROM plans ORDER BY sort").all()) as unknown as { id: string; name: string; tagline: string; price: number; period: string; days: number; features: string; highlight: number }[])
    .map((p) => ({ ...p, features: JSON.parse(p.features) as string[], highlight: !!p.highlight }));
}
