import { db } from "@/lib/db";
import { body, fail, isResp, ok, requireUser, str } from "@/lib/api";
import { grantMembership, provider } from "@/lib/payments";

export async function POST(req: Request) {
  const u = await requireUser(); if (isResp(u)) return u;
  const b = await body(req);
  const orderId = str(b.orderId, 40);
  const o = await db().prepare("SELECT * FROM orders WHERE id=? AND user_id=?").get(orderId, u.id) as { id: string; plan_id: string; provider_ref: string; status: string } | undefined;
  if (!o) return fail("Order not found.", 404);
  if (o.status === "paid") return ok({ paid: true });
  const good = provider().verify({ orderId, providerOrderId: o.provider_ref, paymentId: str(b.paymentId, 80), signature: str(b.signature, 200) });
  if (!good) { await db().prepare("UPDATE orders SET status='failed' WHERE id=?").run(orderId); return fail("Payment could not be verified.", 402); }
  await db().prepare("UPDATE orders SET status='paid' WHERE id=?").run(orderId);
  await grantMembership(u.id, o.plan_id, orderId);
  return ok({ paid: true });
}
