"use client";
import { useEffect, useRef, useState } from "react";
import { api, toast } from "@/lib/client";

type P = { id: number; name: string; title: string; specialty: string; bio: string; certs: string; years: number; rating: number; hue: number; has_photo: number; photo_v: number };
const MAX_BYTES = 140_000;

/** Center-crops to a square, scales to 480px and re-encodes as JPEG under the size cap, so uploads are always small and safe. */
async function toSquareJpeg(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (JPG, PNG or WebP).");
  if (file.size > 15_000_000) throw new Error("That image is over 15 MB. Pick a smaller one.");
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file); } catch { throw new Error("We couldn't read that image. Try a JPG or PNG."); }
  const side = Math.min(bmp.width, bmp.height), canvas = document.createElement("canvas");
  canvas.width = canvas.height = 480;
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Your browser can't process images.");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 480, 480);
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, 480, 480);
  for (const q of [0.88, 0.8, 0.7, 0.6, 0.5, 0.4]) { const url = canvas.toDataURL("image/jpeg", q); if (url.length * 0.75 <= MAX_BYTES) return url; }
  throw new Error("Couldn't shrink that image enough. Try another one.");
}

export default function ProfileEditor({ coachId, onSaved }: { coachId?: number; onSaved?: () => void }) {
  const [p, setP] = useState<P | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<string | null | undefined>(undefined); // undefined = unchanged, null = remove, string = new data URL
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { api<{ profile: P }>("/coach/profile" + (coachId ? `?coachId=${coachId}` : "")).then((r) => r.ok ? setP(r.data.profile) : setErr(r.data.error ?? "Could not load profile.")); }, [coachId]);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setErr("");
    try { setPhoto(await toSquareJpeg(f)); } catch (x) { setErr((x as Error).message); }
  }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await api("/coach/profile", { method: "PUT", body: { ...f, coachId, ...(photo !== undefined ? { photo } : {}) } }); setBusy(false);
    if (!r.ok) { setErr(r.data.error ?? "Could not save."); return; }
    toast("Profile saved. It's live on the site."); setPhoto(undefined); onSaved?.();
    const again = await api<{ profile: P }>("/coach/profile" + (coachId ? `?coachId=${coachId}` : "")); if (again.ok) setP(again.data.profile);
  }
  if (!p) return err ? <div className="err" role="alert">{err}</div> : <div className="skeleton" style={{ height: 300 }} />;
  const shown = photo === undefined ? (p.has_photo ? `/api/v1/coaches/${p.id}/photo?v=${p.photo_v}` : null) : photo;
  return (
    <form onSubmit={save} className="stack" noValidate>
      <div className="row" style={{ gap: "1.5rem", alignItems: "center" }}>
        <div style={{ width: 120, height: 120, borderRadius: "50%", overflow: "hidden", flex: "none", display: "grid", placeItems: "center", background: `linear-gradient(135deg,hsl(${p.hue} 80% 50%),hsl(${(p.hue + 60) % 360} 70% 22%))` }}>
          {shown ? <img src={shown} alt={`Portrait of ${p.name}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <b className="display" style={{ fontSize: "3.5rem" }} aria-hidden>{p.name[0]}</b>}
        </div>
        <div className="stack" style={{ gap: ".5rem" }}>
          <div className="row" style={{ gap: ".5rem" }}>
            <button type="button" className="btn sm" onClick={() => fileRef.current?.click()}>{shown ? "Change photo" : "Upload photo"}</button>
            {shown && <button type="button" className="chip" onClick={() => setPhoto(null)}>Remove</button>}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={pick} hidden aria-label="Choose profile photo" />
          <small className="mute">Square works best. We crop and shrink it for you. {photo !== undefined && <b className="lime">Not saved yet.</b>}</small>
        </div>
      </div>
      <div className="form2">
        <div className="field"><label htmlFor="pt">Title</label><input id="pt" name="title" className="input" defaultValue={p.title} placeholder="Lead Yoga Teacher" required /></div>
        <div className="field"><label htmlFor="ps">Specialty</label><input id="ps" name="specialty" className="input" defaultValue={p.specialty} placeholder="Yoga, Flexibility & PCOS" required /></div>
        <div className="field"><label htmlFor="py">Years of experience</label><input id="py" name="years" type="number" min="0" max="60" className="input" defaultValue={p.years} required /></div>
        <div className="field"><label htmlFor="pc">Certifications</label><input id="pc" name="certs" className="input" defaultValue={p.certs} placeholder="RYT-500, ACE-CPT" /></div>
      </div>
      <div className="field"><label htmlFor="pb">Bio <span className="mute">(shown on the Coaches page, 20-500 characters)</span></label><textarea id="pb" name="bio" className="input" rows={4} maxLength={500} defaultValue={p.bio} required /></div>
      {err && <div className="err" role="alert">{err}</div>}
      <div className="row"><button className="btn" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button><span className="mute" style={{ fontSize: ".85rem" }}>Rating is set by Corelab and can't be edited.</span></div>
    </form>
  );
}
