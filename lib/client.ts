"use client";
export async function api<T = any>(path: string, opts?: { method?: string; body?: unknown }): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  try {
    const r = await fetch("/api/v1" + path, {
      method: opts?.method ?? (opts?.body ? "POST" : "GET"),
      headers: opts?.body ? { "Content-Type": "application/json" } : undefined,
      body: opts?.body ? JSON.stringify(opts.body) : undefined, cache: "no-store",
    });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  } catch { return { ok: false, status: 0, data: { error: "Network error. Check your connection." } as any }; }
}
export const toast = (msg: string) => window.dispatchEvent(new CustomEvent("fitora:toast", { detail: msg }));
export const fmtTime = (ms: number) => new Date(ms).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
export const fmtDay = (ms: number) => new Date(ms).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
