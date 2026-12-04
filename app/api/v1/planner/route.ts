import { db } from "@/lib/db";
import { body, fail, isResp, ok, requireUser } from "@/lib/api";
import { generatePlan, validateInput } from "@/lib/planner";

export async function GET() {
  const u = await requireUser(); if (isResp(u)) return u;
  const r = await db().prepare("SELECT input,plan FROM saved_plans WHERE user_id=?").get(u.id) as { input: string; plan: string } | undefined;
  return ok(r ? { input: JSON.parse(r.input), plan: JSON.parse(r.plan) } : { input: null, plan: null });
}
export async function POST(req: Request) {
  const u = await requireUser(); if (isResp(u)) return u;
  const input = validateInput(await body(req));
  if (typeof input === "string") return fail(input);
  const plan = generatePlan(input);
  await db().prepare(`INSERT INTO saved_plans(user_id,input,plan) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET input=excluded.input, plan=excluded.plan, created_at=datetime('now')`)
    .run(u.id, JSON.stringify(input), JSON.stringify(plan));
  return ok({ input, plan });
}
