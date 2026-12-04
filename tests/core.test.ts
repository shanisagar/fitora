import test from "node:test";
import assert from "node:assert/strict";
import { generatePlan, validateInput } from "../lib/planner.ts";
import { addDays, startMs, weekday } from "../lib/time.ts";

const base = { goal: "weight-loss", level: "beginner", daysPerWeek: 4, diet: "veg", sex: "female", age: 30, weightKg: 65, heightCm: 160 };

test("validateInput rejects out-of-range and accepts valid", () => {
  assert.equal(typeof validateInput({ ...base, age: 5 }), "string");
  assert.equal(typeof validateInput({ ...base, goal: "nope" }), "string");
  assert.equal(typeof validateInput(base), "object");
});
test("plan: deficit for weight loss, 7 days, trains exactly N days", () => {
  const i = validateInput(base); assert.ok(typeof i === "object");
  const p = generatePlan(i);
  assert.ok(p.summary.calories < p.summary.tdee);
  assert.equal(p.week.length, 7); assert.equal(p.meals.length, 7);
  assert.equal(p.week.filter((d) => d.type === "train").length, 4);
});
test("veg plan never includes meat or egg", () => {
  const i = validateInput(base); assert.ok(typeof i === "object");
  const txt = JSON.stringify(generatePlan(i).meals).toLowerCase();
  for (const w of ["chicken", "fish", "egg"]) assert.ok(!txt.includes(w), w);
});
test("calorie floor is respected", () => {
  const i = validateInput({ ...base, weightKg: 35, heightCm: 140, age: 70 }); assert.ok(typeof i === "object");
  assert.ok(generatePlan(i).summary.calories >= 1200);
});
test("IST time helpers", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(weekday("2026-12-04"), 5);
  assert.equal(startMs("2026-12-04", "07:00"), Date.UTC(2026, 11, 4, 1, 30));
});

import { parseClass, safeStreamUrl } from "../lib/classes.ts";
const cls = { title: "Test Flow", style: "Yoga", coach_id: 1, time: "23:30", duration: 30, level: "Beginner", goal: "calm", capacity: 50, days: "6120", blurb: "", calories: 100 };
test("parseClass accepts valid times incl. 00:00 and 23:59, normalises days", () => {
  for (const t of ["00:00", "07:05", "23:59"]) assert.equal(typeof parseClass({ ...cls, time: t }), "object", t);
  assert.equal((parseClass(cls) as { days: string }).days, "0126");
});
test("parseClass rejects bad input", () => {
  for (const bad of [{ time: "24:00" }, { time: "7:00" }, { time: "ab:cd" }, { days: "" }, { duration: 5 }, { capacity: 0 }, { style: "Boxing" }, { title: "x" }]) assert.equal(typeof parseClass({ ...cls, ...bad }), "string", JSON.stringify(bad));
});
test("safeStreamUrl only allows https", () => {
  assert.ok(safeStreamUrl("https://meet.google.com/abc-defg-hij"));
  for (const u of ["http://x.com", "javascript:alert(1)", "ftp://x.com/a", "https://localhost", "nonsense"]) assert.equal(safeStreamUrl(u), null, u);
});
