import { ok } from "@/lib/api";
import { listPlans } from "@/lib/membership";
export async function GET() { return ok({ plans: await listPlans() }); }
