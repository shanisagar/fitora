import crypto from "node:crypto";
import { db } from "./db";

/**
 * Payment provider abstraction.
 *  - No RAZORPAY_* env vars  -> "test" provider (simulated checkout, nothing is charged)
 *  - Both RAZORPAY_* set     -> live Razorpay (Orders API + HMAC signature verification)
 * To add another gateway (Stripe, Cashfree...), implement PaymentProvider and select it in provider().
 */
export type CreateResult = { provider: string; providerOrderId: string; amountPaise: number; keyId?: string };
export interface PaymentProvider {
  name: string;
  create(orderId: string, amountInr: number): Promise<CreateResult>;
  verify(args: { orderId: string; providerOrderId: string; paymentId?: string; signature?: string }): boolean;
}

const testProvider: PaymentProvider = {
  name: "test",
  async create(orderId, amountInr) { return { provider: "test", providerOrderId: `test_${orderId}`, amountPaise: amountInr * 100 }; },
  verify: ({ orderId, providerOrderId, signature }) => providerOrderId === `test_${orderId}` && signature === "test_ok",
};

const razorpay = (id: string, secret: string): PaymentProvider => ({
  name: "razorpay",
  async create(orderId, amountInr) {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64") },
      body: JSON.stringify({ amount: amountInr * 100, currency: "INR", receipt: orderId }),
    });
    if (!res.ok) throw new Error("Payment gateway error");
    const j = (await res.json()) as { id: string };
    return { provider: "razorpay", providerOrderId: j.id, amountPaise: amountInr * 100, keyId: id };
  },
  verify({ providerOrderId, paymentId, signature }) {
    if (!paymentId || !signature) return false;
    const exp = crypto.createHmac("sha256", secret).update(`${providerOrderId}|${paymentId}`).digest("hex");
    return exp.length === signature.length && crypto.timingSafeEqual(Buffer.from(exp), Buffer.from(signature));
  },
});

export function provider(): PaymentProvider {
  const id = process.env.RAZORPAY_KEY_ID, sec = process.env.RAZORPAY_KEY_SECRET;
  return id && sec ? razorpay(id, sec) : testProvider;
}

export async function grantMembership(userId: number, planId: string, orderId: string) {
  const plan = await db().prepare('SELECT days FROM plans WHERE id=?').get(planId) as { days: number };
  const cur = await db().prepare("SELECT MAX(ends_at) e FROM memberships WHERE user_id=? AND ends_at>datetime('now')").get(userId) as { e: string | null };
  const start = cur.e ?? (await db().prepare("SELECT datetime('now') n").get() as { n: string }).n; // extends an active membership
  await db().prepare("INSERT INTO memberships(user_id,plan_id,order_id,starts_at,ends_at) VALUES(?,?,?,?,datetime(?, '+' || ? || ' days'))")
    .run(userId, planId, orderId, start, start, plan.days);
}
