import { db } from "./db";

export type PublicCoach = { id: number; slug: string; name: string; title: string; specialty: string; bio: string; years: number; rating: number; hue: number; certs: string; has_photo: number; photo_v: number };

/** Active coaches for public pages. Never selects the photo bytes themselves (served by /api/v1/coaches/[id]/photo). */
export async function publicCoaches(limit = 50): Promise<PublicCoach[]> {
  return db().prepare("SELECT id,slug,name,title,specialty,bio,years,rating,hue,certs,CASE WHEN photo IS NULL THEN 0 ELSE 1 END has_photo,photo_v FROM coaches WHERE active=1 ORDER BY id LIMIT ?").all(limit);
}
