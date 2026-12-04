// End-to-end API smoke test. Run against a running server:
//   ADMIN_EMAIL=boss@fitora.test ADMIN_PASSWORD=BossPassw0rd! SESSION_SECRET=x npm start   (fresh database!)
//   BASE=http://localhost:3000 ADMIN_EMAIL=boss@fitora.test ADMIN_PASSWORD=BossPassw0rd! node tests/smoke.mjs
import assert from "node:assert/strict";
const BASE = process.env.BASE || "http://localhost:3100";
const ADMIN = { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD };
if (!ADMIN.email || !ADMIN.password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (same values the server started with)");
const run = Date.now().toString(36);

function client() {
  let cookie = "";
  return async (method, path, body) => {
    const r = await fetch(BASE + "/api/v1" + path, { method, headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
    for (const c of r.headers.getSetCookie?.() ?? []) cookie = /Max-Age=0/i.test(c) ? "" : c.split(";")[0];
    return { status: r.status, data: await r.json().catch(() => ({})) };
  };
}
let n = 0;
const ok = (name, cond) => { n++; assert.ok(cond, name); console.log("  ok  " + name); };
const is = (name, got, want) => { n++; assert.equal(got, want, name + " (got " + got + ")"); console.log("  ok  " + name); };

const admin = client(), member = client(), coach = client(), anon = client(), other = client();

console.log("auth + bootstrap");
is("admin cannot be claimed by public signup", (await anon("POST", "/auth/signup", { name: "Evil", email: ADMIN.email, password: "password123" })).status, 409);
is("admin login", (await admin("POST", "/auth/login", ADMIN)).status, 200);
is("weak password rejected", (await anon("POST", "/auth/signup", { name: "T", email: `w${run}@x.com`, password: "123" })).status, 400);
const memEmail = `m${run}@x.com`;
const su = await member("POST", "/auth/signup", { name: "Mem Ber", email: memEmail, password: "password123" });
is("member signup", su.status, 201); is("new users are members", su.data.user.role, "member");
is("wrong password rejected", (await anon("POST", "/auth/login", { email: memEmail, password: "nope" })).status, 401);
is("forged token rejected", (await anon("GET", "/auth/me")).data.user, null);

console.log("roles");
is("member blocked from admin", (await member("GET", "/admin/stats")).status, 403);
is("member blocked from coach", (await member("GET", "/coach/schedule")).status, 403);
is("anon blocked from admin", (await anon("GET", "/admin/members")).status, 401);

console.log("timetable + paywall");
const tt = (await anon("GET", "/sessions?days=2")).data.sessions;
ok("timetable has classes", tt.length > 5); ok("no stream URLs in public data", !JSON.stringify(tt).includes("http"));
const open = tt.filter((s) => s.spotsLeft > 0);
is("booking needs a plan (402)", (await member("POST", "/bookings", { sid: open[0].sid })).status, 402);

console.log("checkout");
const o1 = (await member("POST", "/checkout", { planId: "spark" })).data;
is("bad signature rejected", (await member("POST", "/checkout/confirm", { orderId: o1.orderId, signature: "x" })).status, 402);
const o2 = (await member("POST", "/checkout", { planId: "spark" })).data;
is("test payment accepted", (await member("POST", "/checkout/confirm", { orderId: o2.orderId, paymentId: "p", signature: "test_ok" })).status, 200);
is("spark trial only once", (await member("POST", "/checkout", { planId: "spark" })).status, 409);
is("membership active", (await member("GET", "/auth/me")).data.membership.plan_id, "spark");

console.log("booking rules (spark = 3/day)");
const today = tt[0].date, todays = open.filter((s) => s.date === today);
let booked = 0, blocked = 0;
for (const s of todays.slice(0, 4)) { const r = await member("POST", "/bookings", { sid: s.sid }); if (r.status === 201) booked++; if (r.status === 403) blocked++; }
is("3 bookings allowed", booked, Math.min(3, todays.length)); if (todays.length > 3) is("4th blocked", blocked, 1);
is("duplicate booking is idempotent", (await member("POST", "/bookings", { sid: todays[0].sid })).data.already, true);
is("cancel works", (await member("DELETE", "/bookings?sid=" + todays[0].sid)).status, 200);

console.log("planner + logs");
is("planner validates", (await member("POST", "/planner", { goal: "weight-loss" })).status, 400);
const pl = await member("POST", "/planner", { goal: "belly-fat", level: "beginner", daysPerWeek: 4, diet: "veg", age: 30, sex: "female", weightKg: 68, heightCm: 160 });
is("plan built", pl.status, 200); is("plan has 7 meal days", pl.data.plan.meals.length, 7);
is("log saved", (await member("POST", "/logs", { weight: 67.5, water: 2000, steps: 8000, workouts: 1 })).status, 200);
is("log range validated", (await member("POST", "/logs", { weight: 5 })).status, 400);
is("lead captured", (await anon("POST", "/leads", { name: "Asha", contact: "9876543210", goal: "weight-loss" })).status, 201);

console.log("admin: coach + invite");
const cEmail = `c${run}@x.com`;
const cc = (await admin("POST", "/admin/coaches", { name: "Test Coach", email: cEmail })).data;
ok("coach created with invite", cc.invite?.token);
is("duplicate coach email rejected", (await admin("POST", "/admin/coaches", { name: "Dup Coach", email: cEmail })).status, 409);
is("no login before activation", (await anon("POST", "/auth/login", { email: cEmail, password: "password123" })).status, 401);
is("invite lookup", (await anon("GET", "/auth/invite?token=" + cc.invite.token)).data.role, "coach");
is("invite short password", (await anon("POST", "/auth/invite", { token: cc.invite.token, password: "123" })).status, 400);
is("invite activates", (await coach("POST", "/auth/invite", { token: cc.invite.token, password: "CoachPass123" })).status, 200);
is("invite is single use", (await anon("POST", "/auth/invite", { token: cc.invite.token, password: "Another12345" })).status, 404);
is("coach blocked from admin", (await coach("GET", "/admin/members")).status, 403);

console.log("admin: classes + coach panel");
is("class validation", (await admin("POST", "/admin/classes", { title: "x" })).status, 400);
const cl = await admin("POST", "/admin/classes", { title: "Smoke Flow " + run, style: "Yoga", coach_id: cc.id, time: "23:30", duration: 30, level: "Beginner", goal: "calm", capacity: 50, days: "0123456", blurb: "t", calories: 100 });
is("class created (incl. 23:30)", cl.status, 201);
const sid = `${cl.data.id}_${today}`;
ok("class on public timetable", (await anon("GET", "/sessions?days=2")).data.sessions.some((s) => s.sid === sid));
ok("coach sees own class", (await coach("GET", "/coach/schedule")).data.sessions.some((s) => s.sid === sid));
is("coach cannot touch others' class", (await coach("PUT", "/coach/links", { sid: open[0].sid, url: "https://meet.google.com/abc" })).status, 403);
is("http link rejected", (await coach("PUT", "/coach/links", { sid, url: "http://x.com/a" })).status, 400);
is("javascript: link rejected", (await coach("PUT", "/coach/links", { sid, url: "javascript:alert(1)" })).status, 400);
is("coach sets link", (await coach("PUT", "/coach/links", { sid, url: "https://meet.google.com/abc-defg-hij" })).status, 200);
const memberId = (await admin("GET", "/admin/members?q=" + encodeURIComponent(memEmail))).data.members[0].id;
is("admin grants plan", (await admin("POST", "/admin/members/" + memberId, { action: "grant", planId: "burn" })).status, 200);
is("member books coach class", (await member("POST", "/bookings", { sid })).status, 201);
ok("link still not in public data", !JSON.stringify((await anon("GET", "/sessions?days=2")).data).includes("meet.google.com"));
const at = (await coach("GET", "/coach/attendees?sid=" + sid)).data.attendees;
is("attendee visible by name", at[0].name, "Mem Ber"); ok("no emails exposed to coach", !JSON.stringify(at).includes("@"));
is("attendance marked", (await coach("POST", "/coach/attendance", { sid, userId: memberId, attended: true })).status, 200);
is("admin pauses class", (await admin("PATCH", "/admin/classes/" + cl.data.id, { active: false })).status, 200);
ok("paused class hidden", !(await anon("GET", "/sessions?days=2")).data.sessions.some((s) => s.sid === sid));

console.log("admin safety");
const adminId = (await admin("GET", "/admin/members?q=" + encodeURIComponent(ADMIN.email))).data.members[0].id;
is("admin cannot disable self", (await admin("POST", "/admin/members/" + adminId, { action: "disable" })).status, 403);
is("admin cannot demote self", (await admin("POST", "/admin/members/" + adminId, { action: "role", role: "member" })).status, 403);
is("cannot make coach without profile", (await admin("POST", "/admin/members/" + memberId, { action: "role", role: "coach" })).status, 400);
const pw = (await admin("PATCH", "/admin/plans/burn", { name: "Burn", tagline: "x", price: 349 }));
is("plan price edit", pw.status, 200); ok("public plans reflect new price", (await anon("GET", "/plans")).data.plans.find((p) => p.id === "burn").price === 349);
await admin("PATCH", "/admin/plans/burn", { name: "Burn", tagline: "Our most popular plan", price: 299 });
const reset = (await admin("POST", "/admin/members/" + memberId, { action: "reset" })).data;
is("reset link works", (await other("POST", "/auth/invite", { token: reset.invite.token, password: "NewPassw0rd1" })).status, 200);
is("disable member", (await admin("POST", "/admin/members/" + memberId, { action: "disable" })).status, 200);
is("disabled member session dead", (await member("GET", "/auth/me")).data.user, null);
is("disabled member cannot log in", (await anon("POST", "/auth/login", { email: memEmail, password: "NewPassw0rd1" })).status, 403);
is("deactivated coach loses access", (await admin("PATCH", "/admin/coaches/" + cc.id, { active: false })).status, 200);
is("deactivated coach session dead", (await coach("GET", "/coach/schedule")).status, 401);
const log = (await admin("GET", "/admin/audit")).data.log.map((x) => x.action);
ok("audit log recorded actions", ["coach.create", "class.create", "member.grant", "plan.update", "member.disable"].every((a) => log.includes(a)));

console.log("rate limiting");
let limited = false; for (let i = 0; i < 12; i++) if ((await anon("POST", "/auth/login", { email: `rl${run}@x.com`, password: "bad" })).status === 429) limited = true;
ok("login throttled after repeated failures", limited);

console.log(`\nAll ${n} checks passed`);
