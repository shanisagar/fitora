// All scheduling is in India Standard Time (UTC+5:30, no DST).
const IST_OFFSET_MIN = 330;
export function istNow(d = new Date()) {
  const t = new Date(d.getTime() + IST_OFFSET_MIN * 60000);
  return t; // use getUTC* getters to read IST wall-clock
}
export function istDateStr(d = new Date()) { return istNow(d).toISOString().slice(0, 10); }
export function addDays(dateStr: string, n: number) {
  const t = new Date(dateStr + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10);
}
export function weekday(dateStr: string) { return new Date(dateStr + "T00:00:00Z").getUTCDay(); }
/** epoch ms for class start */
export function startMs(dateStr: string, time: string) {
  return new Date(`${dateStr}T${time}:00+05:30`).getTime();
}
