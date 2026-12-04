import { createClient, type Client, type InValue } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";
import { COACHES, TEMPLATES, PLANS } from "./seed";
import { hashPassword } from "./auth-hash";

/**
 * Database access (libSQL = SQLite dialect).
 *  - Production / Vercel:  set TURSO_DATABASE_URL (+ TURSO_AUTH_TOKEN) -> hosted Turso database (free tier).
 *  - Local dev / tests:    defaults to file:data/fitora.db (a plain SQLite file, no account needed).
 * The first query lazily creates / migrates the schema and seeds starter data (once, guarded by meta.schema_version).
 */
const SCHEMA_VERSION = 3;
const g = globalThis as unknown as { __fitoraClient?: Client; __fitoraReady?: Promise<void> };

function client(): Client {
  if (!g.__fitoraClient) {
    let url = process.env.TURSO_DATABASE_URL;
    if (!url) { fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true }); url = "file:data/fitora.db"; } // local dev default
    g.__fitoraClient = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN || process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN || undefined });
  }
  return g.__fitoraClient;
}
function ready(): Promise<void> {
  if (!g.__fitoraReady) g.__fitoraReady = init(client()).catch((e) => { g.__fitoraReady = undefined; throw e; });
  return g.__fitoraReady;
}

type Args = unknown[];
const norm = (v: unknown): InValue => (v === undefined || v === null ? null : typeof v === "boolean" ? (v ? 1 : 0) : (v as InValue));
const plain = (cols: string[], row: ArrayLike<unknown>) => Object.fromEntries(cols.map((c, i) => [c, row[i]]));

export function db() {
  const exec = async (sql: string, args: Args) => { await ready(); return client().execute({ sql, args: args.map(norm) }); };
  return {
    prepare(sql: string) {
      return {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        async get(...args: Args): Promise<any> { const r = await exec(sql, args); return r.rows[0] ? plain(r.columns, r.rows[0]) : undefined; },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        async all(...args: Args): Promise<any[]> { const r = await exec(sql, args); return r.rows.map((row) => plain(r.columns, row)); },
        async run(...args: Args) { const r = await exec(sql, args); return { changes: r.rowsAffected, lastInsertRowid: Number(r.lastInsertRowid ?? 0) }; },
      };
    },
    async exec(sql: string) { await ready(); await client().executeMultiple(sql); },
  };
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
    pass TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS coaches(
    id INTEGER PRIMARY KEY, slug TEXT UNIQUE, name TEXT, title TEXT, specialty TEXT, bio TEXT,
    years INTEGER, rating REAL, hue INTEGER, certs TEXT);
  CREATE TABLE IF NOT EXISTS templates(
    id INTEGER PRIMARY KEY, slug TEXT UNIQUE, title TEXT, style TEXT, coach_id INTEGER REFERENCES coaches(id),
    time TEXT, duration INTEGER, level TEXT, goal TEXT, capacity INTEGER, days TEXT, blurb TEXT, calories INTEGER, join_url TEXT);
  CREATE TABLE IF NOT EXISTS plans(
    id TEXT PRIMARY KEY, name TEXT, tagline TEXT, price INTEGER, period TEXT, days INTEGER, features TEXT, highlight INTEGER DEFAULT 0, sort INTEGER);
  CREATE TABLE IF NOT EXISTS orders(
    id TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id), plan_id TEXT, amount INTEGER, currency TEXT DEFAULT 'INR',
    provider TEXT, provider_ref TEXT, status TEXT NOT NULL DEFAULT 'created', created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS memberships(
    id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id), plan_id TEXT, order_id TEXT,
    starts_at TEXT NOT NULL, ends_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS bookings(
    id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id), template_id INTEGER REFERENCES templates(id),
    date TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(user_id, template_id, date));
  CREATE TABLE IF NOT EXISTS logs(
    id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id), date TEXT NOT NULL,
    weight REAL, water INTEGER, steps INTEGER, workouts INTEGER, UNIQUE(user_id, date));
  CREATE TABLE IF NOT EXISTS saved_plans(
    user_id INTEGER PRIMARY KEY REFERENCES users(id), input TEXT, plan TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS leads(
    id INTEGER PRIMARY KEY, name TEXT, contact TEXT, goal TEXT, source TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS session_links(template_id INTEGER, date TEXT, url TEXT NOT NULL, set_by INTEGER, PRIMARY KEY(template_id,date));
  CREATE TABLE IF NOT EXISTS invites(token_hash TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id), expires_at INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS audit_log(id INTEGER PRIMARY KEY, actor_id INTEGER, actor_name TEXT, action TEXT, detail TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS rate_limits(k TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS idx_bookings_tpl ON bookings(template_id, date);
`;
const COLS: [string, string, string][] = [
  ["users", "disabled", "INTEGER NOT NULL DEFAULT 0"], ["coaches", "user_id", "INTEGER"], ["coaches", "active", "INTEGER NOT NULL DEFAULT 1"], ["coaches", "photo", "TEXT"], ["coaches", "photo_v", "INTEGER NOT NULL DEFAULT 0"],
  ["templates", "active", "INTEGER NOT NULL DEFAULT 1"], ["bookings", "attended", "INTEGER NOT NULL DEFAULT 0"], ["leads", "status", "TEXT NOT NULL DEFAULT 'new'"],
];

async function init(c: Client) {
  await c.execute("CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT)");
  const v = await c.execute("SELECT v FROM meta WHERE k='schema_version'");
  if (Number(v.rows[0]?.[0] ?? 0) < SCHEMA_VERSION) {
    await c.executeMultiple(SCHEMA);
    for (const [t, col, def] of COLS) {
      const info = await c.execute(`PRAGMA table_info(${t})`);
      if (!info.rows.some((r) => r[1] === col)) await c.execute(`ALTER TABLE ${t} ADD COLUMN ${col} ${def}`).catch(() => {}); // tolerate a concurrent cold start winning the race
    }
    const has = await c.execute("SELECT COUNT(*) FROM coaches");
    if (Number(has.rows[0][0]) === 0) {
      await c.batch([
        ...COACHES.map((x) => ({ sql: "INSERT OR IGNORE INTO coaches(id,slug,name,title,specialty,bio,years,rating,hue,certs) VALUES(?,?,?,?,?,?,?,?,?,?)", args: [x.id, x.slug, x.name, x.title, x.specialty, x.bio, x.years, x.rating, x.hue, x.certs] })),
        ...TEMPLATES.map((t) => ({ sql: "INSERT OR IGNORE INTO templates(id,slug,title,style,coach_id,time,duration,level,goal,capacity,days,blurb,calories) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)", args: [t.id, t.slug, t.title, t.style, t.coach_id, t.time, t.duration, t.level, t.goal, t.capacity, t.days, t.blurb, t.calories] })),
        ...PLANS.map((p) => ({ sql: "INSERT OR IGNORE INTO plans(id,name,tagline,price,period,days,features,highlight,sort) VALUES(?,?,?,?,?,?,?,?,?)", args: [p.id, p.name, p.tagline, p.price, p.period, p.days, JSON.stringify(p.features), p.highlight ? 1 : 0, p.sort] })),
      ], "write");
    }
    await c.execute({ sql: "INSERT INTO meta(k,v) VALUES('schema_version',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", args: [String(SCHEMA_VERSION)] });
  }
  await bootstrapAdmin(c);
}

/** Admin is created from env (ADMIN_EMAIL + ADMIN_PASSWORD), never from public signup, so nobody can claim it by registering first. */
async function bootstrapAdmin(c: Client) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), pw = process.env.ADMIN_PASSWORD;
  if (!email || !pw || pw.length < 10) return;
  const u = await c.execute({ sql: "SELECT id,role FROM users WHERE email=?", args: [email] });
  if (!u.rows.length) await c.execute({ sql: "INSERT OR IGNORE INTO users(email,name,pass,role) VALUES(?,?,?,'admin')", args: [email, "Admin", hashPassword(pw)] });
  else if (u.rows[0][1] !== "admin") await c.execute({ sql: "UPDATE users SET role='admin' WHERE id=?", args: [u.rows[0][0] as number] });
}
