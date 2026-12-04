import { db } from "@/lib/db";
import { body, clientIp, fail, ok, str } from "@/lib/api";
import { rateLimit } from "@/lib/auth";

export async function POST(req: Request) {
  if (!await rateLimit("lead:" + clientIp(req), 5)) return fail("Too many requests. Try later.", 429);
  const b = await body(req);
  const name = str(b.name, 80), contact = str(b.contact, 120), goal = str(b.goal, 40), source = str(b.source, 40) || "site";
  if (name.length < 2) return fail("Please enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact) && !/^[+]?\d[\d\s-]{8,14}$/.test(contact)) return fail("Enter a valid email or phone number.");
  await db().prepare("INSERT INTO leads(name,contact,goal,source) VALUES(?,?,?,?)").run(name, contact, goal, source);
  return ok({ ok: true }, 201);
}
