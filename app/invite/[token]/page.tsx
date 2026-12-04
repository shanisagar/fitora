import type { Metadata } from "next";
import InviteForm from "@/components/InviteForm";
export const metadata: Metadata = { title: "Activate your account", robots: { index: false } };
export default async function Invite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <div className="wrap" style={{ display: "grid", placeItems: "center", minHeight: "100svh", paddingTop: 100, paddingBottom: 60 }}><div style={{ width: "min(460px,100%)" }} className="stack"><div className="center"><span className="eyebrow">Corelab team</span><h1 style={{ fontSize: "3.4rem", margin: ".6rem 0" }}>Set your <span className="lime">password</span></h1></div><InviteForm token={token} /></div></div>;
}
