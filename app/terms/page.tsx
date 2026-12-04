import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms of Service" };
export default function Terms() {
  return <div className="wrap"><div className="page-head prose"><h1 style={{ fontSize: "4.5rem" }}>Terms</h1>
    <p className="mute">Last updated: December 2026. Have a lawyer review this template before launch.</p>
    <h2>Membership</h2><p>Plans grant access to live classes and features for the paid period. Memberships do not auto-renew; you choose when to extend.</p>
    <h2>Bookings</h2><p>Bookings can be cancelled any time before class. Spark plans allow up to 3 bookings per day.</p>
    <h2>Refunds</h2><p>If something went wrong with a payment, email hello@corelab.fit within 7 days and we'll make it right.</p>
    <h2>Safe training</h2><p>You exercise at your own risk. Stop if you feel pain or dizziness and seek medical advice.</p>
    <h2>Acceptable use</h2><p>Don't share your account or record and redistribute live classes.</p></div></div>;
}
