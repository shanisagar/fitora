import Link from "next/link";
export default function NotFound() {
  return <div className="wrap center" style={{ minHeight: "100svh", display: "grid", placeItems: "center" }}><div><h1 className="outline" style={{ fontSize: "clamp(6rem,24vw,16rem)" }}>404</h1><p className="lead" style={{ margin: "0 auto 2rem" }}>This page skipped leg day. Let's get you back.</p><Link href="/" className="btn">Back home</Link></div></div>;
}
