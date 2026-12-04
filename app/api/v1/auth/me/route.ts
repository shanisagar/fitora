import { getUser } from "@/lib/auth";
import { activeMembership } from "@/lib/membership";
import { ok } from "@/lib/api";
export async function GET() {
  const user = await getUser();
  return ok({ user, membership: user ? await activeMembership(user.id) : null });
}
