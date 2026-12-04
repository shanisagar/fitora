export const STYLES = ["Yoga", "Zumba", "HIIT", "Dance", "Strength", "Mindful"];
export const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"];
export const GOAL_IDS = ["weight-loss", "belly-fat", "flexibility", "cardio", "strength", "calm"];

export type ClassInput = { title: string; style: string; coach_id: number; time: string; duration: number; level: string; goal: string; capacity: number; days: string; blurb: string; calories: number };
export function parseClass(b: Record<string, unknown>): ClassInput | string {
  const s = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const title = s(b.title, 60); if (title.length < 3) return "Class title is required.";
  const style = s(b.style, 20); if (!STYLES.includes(style)) return "Choose a style.";
  const level = s(b.level, 20); if (!LEVELS.includes(level)) return "Choose a level.";
  const goal = s(b.goal, 20); if (!GOAL_IDS.includes(goal)) return "Choose a goal.";
  const time = s(b.time, 5); if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return "Time must be HH:MM (24h).";
  const days = [...new Set(String(b.days ?? "").replace(/[^0-6]/g, "").split(""))].sort().join(""); if (!days) return "Pick at least one day.";
  const n = (v: unknown) => Number(v);
  const duration = n(b.duration), capacity = n(b.capacity), calories = n(b.calories), coach_id = n(b.coach_id);
  if (!(duration >= 10 && duration <= 120)) return "Duration must be 10-120 minutes.";
  if (!(capacity >= 1 && capacity <= 2000)) return "Capacity must be 1-2000.";
  if (!(calories >= 0 && calories <= 1500)) return "Calories must be 0-1500.";
  if (!Number.isInteger(coach_id) || coach_id < 1) return "Choose a coach.";
  return { title, style, level, goal, time, days, duration: Math.round(duration), capacity: Math.round(capacity), calories: Math.round(calories), coach_id, blurb: s(b.blurb, 300) };
}
export function safeStreamUrl(u: string): string | null {
  try { const x = new URL(u); return x.protocol === "https:" && x.hostname.includes(".") ? x.toString() : null; } catch { return null; }
}
