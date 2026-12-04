import crypto from "node:crypto";
import { db } from "@/lib/db";
import { body, fail, isResp, ok, requireUser, str } from "@/lib/api";
import { provider } from "@/lib/payments";

export async function POST(req: Request) {
  const u = await requireUser(); if (isResp(u)) return u;
  const planId = str((await body(req)).planId, 20);
  const plan = await db().prepare("SELECT id,name,price FROM plans WHERE id=?").get(planId) as { id: string; name: string; price: number } | undefined;
  if (!plan) return fail("Unknown plan.", 404);
  if (plan.id === "spark" && await db().prepare("SELECT 1 FROM orders WHERE user_id=? AND plan_id='spark' AND status='paid'").get(u.id))
    return fail("The ₹19 starter month is one per member. Choose Burn or Elite.", 409);
  const orderId = "ord_" + crypto.randomBytes(8).toString("hex");
  try {
    const p = provider();
    const r = await p.create(orderId, plan.price);
    await db().prepare("INSERT INTO orders(id,user_id,plan_id,amount,provider,provider_ref) VALUES(?,?,?,?,?,?)").run(orderId, u.id, plan.id, plan.price, r.provider, r.providerOrderId);
    return ok({ orderId, plan, ...r, user: { name: u.name, email: u.email } });
  } catch { return fail("Payment gateway is unavailable right now. Please try again.", 502); }
}
