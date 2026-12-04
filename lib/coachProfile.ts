export type ProfileInput = { title: string; specialty: string; bio: string; certs: string; years: number; photo?: Buffer | null };
export const MAX_PHOTO_BYTES = 150_000;

/** Validates a photo data URL: must be a JPEG (the editor re-encodes every upload to JPEG) under the size cap. */
export function parsePhoto(v: unknown): Buffer | string {
  if (typeof v !== "string" || v.length > MAX_PHOTO_BYTES * 1.4) return typeof v === "string" ? "Photo is too large. Pick a smaller image." : "Invalid photo.";
  const m = /^data:image[/]jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(v);
  if (!m) return "Photo must be a JPEG. Use the photo picker, which converts it for you.";
  const buf = Buffer.from(m[1], "base64");
  if (buf.length < 100 || buf.length > MAX_PHOTO_BYTES) return "Photo is too large. Pick a smaller image.";
  if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) return "That file isn't a valid JPEG image.";
  return buf;
}

export function parseProfile(b: Record<string, unknown>): ProfileInput | string {
  const s = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const title = s(b.title, 60), specialty = s(b.specialty, 80), bio = s(b.bio, 500), certs = s(b.certs, 120);
  const years = Number(b.years);
  if (title.length < 2) return "Title is required (e.g. Lead Yoga Teacher).";
  if (specialty.length < 2) return "Specialty is required.";
  if (bio.length < 20) return "Write a bio of at least 20 characters so members get to know you.";
  if (!Number.isInteger(years) || years < 0 || years > 60) return "Years of experience must be a whole number from 0 to 60.";
  const out: ProfileInput = { title, specialty, bio, certs, years };
  if (b.photo === null) out.photo = null;
  else if (b.photo !== undefined) { const p = parsePhoto(b.photo); if (typeof p === "string") return p; out.photo = p; }
  return out;
}
