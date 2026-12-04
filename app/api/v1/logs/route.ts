import { db } from "@/lib/db";
import { body, fail, isResp, ok, requireUser } from "@/lib/api";
import { istDateStr } from "@/lib/time";

export async function GET() {
  const u = await requireUser(); if (isResp(u)) return u;
  const logs = await db().prepare("SELECT date,weight,water,steps,workouts FROM logs WHERE user_id=? ORDER BY date DESC LIMIT 60").all(u.id);
  return ok({ logs: [...logs].reverse(), today: istDateStr() });
}
export async function POST(req: Request) {
  const u = await requireUser(); if (isResp(u)) return u;
  const b = await body(req);
  const num = (v: unknown, lo: number, hi: number) => (v === null || v === undefined || v === "" ? null : Number(v) >= lo && Number(v) <= hi ? Number(v) : NaN);
  const weight = num(b.weight, 25, 300), water = num(b.water, 0, 20000), steps = num(b.steps, 0, 200000), workouts = num(b.workouts, 0, 10);
  if ([weight, water, steps, workouts].some((x) => Number.isNaN(x))) return fail("One of those values looks out of range.");
  const date = istDateStr();
  await db().prepare(`INSERT INTO logs(user_id,date,weight,water,steps,workouts) VALUES(?,?,?,?,?,?)
    ON CONFLICT(user_id,date) DO UPDATE SET weight=COALESCE(excluded.weight,weight), water=COALESCE(excluded.water,water),
    steps=COALESCE(excluded.steps,steps), workouts=COALESCE(excluded.workouts,workouts)`).run(u.id, date, weight, water, steps, workouts);
  return ok({ saved: true });
}
