import { db } from "./db";
import type { User } from "./auth";
export function audit(actor: User, action: string, detail = "") {
  db().prepare("INSERT INTO audit_log(actor_id,actor_name,action,detail) VALUES(?,?,?,?)").run(actor.id, actor.name, action, detail.slice(0, 300));
}
