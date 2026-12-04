import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy Policy" };
export default function Privacy() {
  return <div className="wrap"><div className="page-head prose"><h1 style={{ fontSize: "4.5rem" }}>Privacy</h1>
    <p className="mute">Last updated: December 2026. Have a lawyer review this template before launch.</p>
    <h2>What we collect</h2><p>Account details (name, email), bookings, and the health metrics you choose to log (weight, water, steps). Payments are handled by our payment gateway; we never store card numbers.</p>
    <h2>How we use it</h2><ul><li>To run your account, bookings and membership.</li><li>To build your workout and diet plan.</li><li>To contact you about classes you booked.</li></ul>
    <h2>Your control</h2><p>You can request export or deletion of your data any time at hello@corelab.fit. We don't sell personal data.</p>
    <h2>Health disclaimer</h2><p>Corelab is not medical advice. Consult a doctor before starting any new exercise or diet program, especially with a medical condition or pregnancy.</p></div></div>;
}
