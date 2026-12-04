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
