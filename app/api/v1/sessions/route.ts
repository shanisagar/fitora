import { getUser } from "@/lib/auth";
import { ok } from "@/lib/api";
import { sessionsFor } from "@/lib/sessions";
import { istDateStr } from "@/lib/time";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const days = Math.min(14, Math.max(1, Number(new URL(req.url).searchParams.get("days")) || 7));
  const u = await getUser();
  return ok({ sessions: (await sessionsFor(istDateStr(), days, u?.id)).filter((s) => s.status !== "ended"), now: Date.now() });
}
