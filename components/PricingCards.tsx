"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, toast } from "@/lib/client";

type P = { id: string; name: string; tagline: string; price: number; period: string; features: string[]; highlight: boolean };
type Order = { orderId: string; provider: string; providerOrderId: string; amountPaise: number; keyId?: string; plan: { id: string; name: string; price: number }; user: { name: string; email: string } };
declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => { open(): void } } }

export default function PricingCards({ plans, signedIn, current }: { plans: P[]; signedIn: boolean; current?: string | null }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null), [busy, setBusy] = useState(""), [err, setErr] = useState("");

  async function choose(p: P) {
    if (!signedIn) { router.push("/auth?mode=signup&next=/pricing"); return; }
    setBusy(p.id); setErr("");
    const r = await api<Order>("/checkout", { body: { planId: p.id } });
    setBusy("");
    if (!r.ok) { toast(r.data.error ?? "Could not start checkout."); return; }
    if (r.data.provider === "razorpay") return openRazorpay(r.data);
    setOrder(r.data);
  }

  async function openRazorpay(o: Order) {
    if (!window.Razorpay) await new Promise<void>((res, rej) => { const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => res(); s.onerror = () => rej(); document.body.appendChild(s); }).catch(() => toast("Could not load payment window."));
    if (!window.Razorpay) return;
    new window.Razorpay({
      key: o.keyId, amount: o.amountPaise, currency: "INR", name: "Corelab", description: `${o.plan.name} plan`, order_id: o.providerOrderId,
      prefill: { name: o.user.name, email: o.user.email }, theme: { color: "#d4ff3a" },
      handler: (resp: { razorpay_payment_id: string; razorpay_signature: string }) => confirm(o.orderId, resp.razorpay_payment_id, resp.razorpay_signature),
    }).open();
  }

  async function confirm(orderId: string, paymentId?: string, signature?: string) {
    setBusy("confirm"); setErr("");
    const r = await api("/checkout/confirm", { body: { orderId, paymentId, signature } });
    setBusy("");
    if (!r.ok) { setErr(r.data.error ?? "Payment failed."); return; }
    setOrder(null); toast("You're in! Membership active. Book your first class 🎉"); router.push("/classes"); router.refresh();
  }

  return (
    <>
      <div className="grid g3" style={{ alignItems: "stretch" }}>
        {plans.map((p) => (
          <div key={p.id} className={"card plan" + (p.highlight ? " hot" : "")}>
            {p.highlight && <span className="badge">MOST POPULAR</span>}
            <div><h3>{p.name}</h3><p className="mute">{p.tagline}</p></div>
            <div className="price">₹{p.price.toLocaleString("en-IN")}<small> / {p.period}</small></div>
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <button className={"btn" + (p.highlight ? "" : " ghost")} style={{ marginTop: "auto" }} disabled={!!busy} onClick={() => choose(p)}>
              {busy === p.id ? "Starting…" : current === p.id ? "Renew / extend" : p.id === "spark" ? "Start for ₹19" : `Choose ${p.name}`}</button>
          </div>
        ))}
      </div>
      {order && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Checkout" onClick={(e) => e.target === e.currentTarget && setOrder(null)}>
          <div className="modal stack">
            <div className="row between"><h3>Checkout</h3><button className="chip" onClick={() => setOrder(null)}>Close</button></div>
            <div className="card" style={{ background: "var(--ink2)" }}><div className="row between"><span>{order.plan.name} plan</span><b className="display" style={{ fontSize: "1.8rem" }}>₹{order.plan.price}</b></div></div>
            <p className="mute" style={{ fontSize: ".85rem" }}>🧪 Test mode: no real money is charged. Add Razorpay keys to the environment to go live.</p>
            <div className="field"><label>Card number</label><input className="input" defaultValue="4111 1111 1111 1111" readOnly /></div>
            <div className="form2"><div className="field"><label>Expiry</label><input className="input" defaultValue="12/30" readOnly /></div><div className="field"><label>CVV</label><input className="input" defaultValue="123" readOnly /></div></div>
            {err && <div className="err" role="alert">{err}</div>}
            <button className="btn" disabled={busy === "confirm"} onClick={() => confirm(order.orderId, "pay_test", "test_ok")}>{busy === "confirm" ? "Processing…" : `Pay ₹${order.plan.price}`}</button>
          </div>
        </div>
      )}
    </>
  );
}
