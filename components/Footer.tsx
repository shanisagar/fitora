import Link from "next/link";
export default function Footer() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP || "919999999999";
  return (
    <>
      <footer>
        <div className="wrap">
          <div className="foot">
            <div><Link href="/" className="logo"><i />CORELAB</Link><p className="mute" style={{ marginTop: "1rem", maxWidth: 320 }}>Live fitness classes you can do from your living room. Zumba, HIIT, Yoga, Dance and more, every day, 7 AM to 8 PM.</p></div>
            <div><h4>Train</h4><ul><li><Link href="/classes">Live timetable</Link></li><li><Link href="/coaches">Coaches</Link></li><li><Link href="/plan">Plan builder</Link></li><li><Link href="/pricing">Pricing</Link></li></ul></div>
            <div><h4>Account</h4><ul><li><Link href="/auth">Sign in</Link></li><li><Link href="/dashboard">Dashboard</Link></li><li><Link href="/auth?next=/coach">Coach &amp; staff login</Link></li></ul></div>
            <div><h4>Company</h4><ul><li><Link href="/privacy">Privacy</Link></li><li><Link href="/terms">Terms</Link></li><li><a href="mailto:hello@corelab.fit">hello@corelab.fit</a></li></ul></div>
          </div>
          <div className="giant" aria-hidden>CORELAB</div>
          <p className="mute center" style={{ fontSize: ".8rem", marginTop: "1rem" }}>© {new Date().getFullYear()} Corelab. Consult a doctor before starting any new exercise or diet program.</p>
        </div>
      </footer>
      <a className="wa" href={`https://wa.me/${wa}?text=${encodeURIComponent("Hi Corelab! I'd like to know more about your classes.")}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 8.5c.2 2.6 3.900 6 6.500 6.200l1-1.300-2-1-.9.700c-.9-.4-1.700-1.200-2.100-2.100l.7-.9-1-2z" fill="#fff" stroke="none"/></svg>
      </a>
    </>
  );
}
