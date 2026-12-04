import { db } from "@/lib/db";
import { body, fail, isResp, ok, str } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { ownedSession } from "@/lib/coachAccess";
import { safeStreamUrl } from "@/lib/classes";
import { audit } from "@/lib/audit";

export async function PUT(req: Request) {
  const u = await requireRole("coach", "admin"); if (isResp(u)) return u;
  const b = await body(req); const s = await ownedSession(u, str(b.sid, 40)); if (!s) return fail("That isn't one of your classes.", 403);
  const raw = str(b.url, 500);
  if (!raw) { await db().prepare("DELETE FROM session_links WHERE template_id=? AND date=?").run(s.id, s.date); return ok({ ok: true }); }
  const url = safeStreamUrl(raw); if (!url) return fail("Enter a valid https:// link (Zoom, Google Meet, YouTube Live...).");
  await db().prepare("INSERT INTO session_links(template_id,date,url,set_by) VALUES(?,?,?,?) ON CONFLICT(template_id,date) DO UPDATE SET url=excluded.url,set_by=excluded.set_by").run(s.id, s.date, url, u.id);
  await audit(u, "link.set", `${s.id}_${s.date}`); return ok({ ok: true });
}
