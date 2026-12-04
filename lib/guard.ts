import { fail } from "./api";
import { getUser, type User } from "./auth";
import { NextResponse } from "next/server";

/** Server-side role check. Always call this first in privileged routes; hiding UI is never enough. */
export async function requireRole(...roles: string[]): Promise<User | NextResponse> {
  const u = await getUser();
  if (!u) return fail("Please sign in to continue.", 401);
  if (!roles.includes(u.role)) return fail("You don't have permission to do that.", 403);
  return u;
}
