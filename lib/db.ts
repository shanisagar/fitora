import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { COACHES, TEMPLATES, PLANS } from "./seed";

const g = globalThis as unknown as { __fitoraDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (g.__fitoraDb) return g.__fitoraDb;
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  const d = new DatabaseSync(path.join(dir, "fitora.db"));
  d.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  d.exec(`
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
  CREATE INDEX IF NOT EXISTS idx_bookings_tpl ON bookings(template_id, date);
  `);
  seed(d);
  g.__fitoraDb = d;
  return d;
}

function seed(d: DatabaseSync) {
  const has = d.prepare("SELECT COUNT(*) c FROM coaches").get() as { c: number };
  if (has.c > 0) return;
  d.exec("BEGIN");
  const ic = d.prepare("INSERT INTO coaches(id,slug,name,title,specialty,bio,years,rating,hue,certs) VALUES(?,?,?,?,?,?,?,?,?,?)");
  for (const c of COACHES) ic.run(c.id, c.slug, c.name, c.title, c.specialty, c.bio, c.years, c.rating, c.hue, c.certs);
  const it = d.prepare("INSERT INTO templates(id,slug,title,style,coach_id,time,duration,level,goal,capacity,days,blurb,calories) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)");
  for (const t of TEMPLATES) it.run(t.id, t.slug, t.title, t.style, t.coach_id, t.time, t.duration, t.level, t.goal, t.capacity, t.days, t.blurb, t.calories);
  const ip = d.prepare("INSERT INTO plans(id,name,tagline,price,period,days,features,highlight,sort) VALUES(?,?,?,?,?,?,?,?,?)");
  for (const p of PLANS) ip.run(p.id, p.name, p.tagline, p.price, p.period, p.days, JSON.stringify(p.features), p.highlight ? 1 : 0, p.sort);
  d.exec("COMMIT");
}
