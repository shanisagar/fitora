import { db } from "./db";
import type { User } from "./auth";
export async function audit(actor: User, action: string, detail = "") {
  await db().prepare("INSERT INTO audit_log(actor_id,actor_name,action,detail) VALUES(?,?,?,?)").run(actor.id, actor.name, action, detail.slice(0, 300));
}
