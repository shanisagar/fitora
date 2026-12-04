import { db } from "@/lib/db";
import { body, fail, isResp, ok } from "@/lib/api";
import { requireRole } from "@/lib/guard";
import { parseClass } from "@/lib/classes";
import { audit } from "@/lib/audit";

export async function GET() {
  const u = await requireRole("admin"); if (isResp(u)) return u;
  return ok({ classes: await db().prepare("SELECT t.id,t.title,t.style,t.coach_id,c.name coach_name,t.time,t.duration,t.level,t.goal,t.capacity,t.days,t.blurb,t.calories,t.active FROM templates t JOIN coaches c ON c.id=t.coach_id ORDER BY t.time").all() });
}
export async function POST(req: Request) {
  const a = await requireRole("admin"); if (isResp(a)) return a;
  const c = parseClass(await body(req)); if (typeof c === "string") return fail(c);
  if (!await db().prepare("SELECT 1 FROM coaches WHERE id=? AND active=1").get(c.coach_id)) return fail("Choose an active coach.");
  const slug = c.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now().toString(36);
  const id = Number((await db().prepare("INSERT INTO templates(slug,title,style,coach_id,time,duration,level,goal,capacity,days,blurb,calories) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)")
    .run(slug, c.title, c.style, c.coach_id, c.time, c.duration, c.level, c.goal, c.capacity, c.days, c.blurb, c.calories)).lastInsertRowid);
  await audit(a, "class.create", `${c.title} ${c.time}`); return ok({ id }, 201);
}
