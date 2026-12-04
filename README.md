# Fitora

Live fitness classes platform (Zumba, HIIT, Yoga, Dance, Strength, Mindfulness) with a daily IST timetable, class booking,
memberships + checkout, a personalised workout / Indian diet plan builder, and a progress dashboard.

Built with Next.js 16 (App Router), React 19, Framer Motion and Node's built-in SQLite. No native dependencies.

## Run
```bash
npm install
npm run dev          # http://localhost:3000
npm test             # unit tests (planner, IST time helpers)
npm run build && SESSION_SECRET=<long-random-string> npm start
```
The database (`data/fitora.db`) is created and seeded automatically on first request.

## Environment (see `.env.example`)
| Var | Purpose |
|---|---|
| `SESSION_SECRET` | **Required in production.** Signs session tokens. |
| `ADMIN_EMAIL` | Account created with this email becomes admin (`/admin`). |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Set both to switch from test payments to live Razorpay. |
| `NEXT_PUBLIC_WHATSAPP` | Number for the floating WhatsApp button. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for sitemap / metadata. |

## Payments
`lib/payments.ts` defines a `PaymentProvider` interface. Without Razorpay keys the built-in **test provider** runs a simulated
checkout (nothing is charged). With keys, orders are created via the Razorpay Orders API and verified server-side by HMAC
signature before a membership is granted. Add another gateway by implementing the interface. The live Razorpay path is
implemented per their docs but has **not** been exercised against the real API yet: test it in Razorpay test mode first.

## Mobile app
The whole backend is a versioned JSON API under `/api/v1/*`. The web app uses an httpOnly cookie; a mobile app can use the same
endpoints with `Authorization: Bearer <token>` (the token is returned by `/auth/login` and `/auth/signup`).

| Endpoint | |
|---|---|
| `POST /auth/signup` `/auth/login` `/auth/logout`, `GET /auth/me` | accounts |
| `GET /sessions?days=7` | live timetable (IST, spots left, `mine`) |
| `GET/POST/DELETE /bookings` | list, book `{sid}`, cancel `?sid=` |
| `GET /plans`, `POST /checkout`, `POST /checkout/confirm` | membership purchase |
| `GET/POST /planner` | workout + diet plan |
| `GET/POST /logs` | weight / water / steps / workouts |
| `POST /leads`, `GET /admin/stats` | call-back requests, admin KPIs |

## Before real launch (known gaps)
- **Live streaming is not built in.** The live room shows countdown and class info; paste a Zoom/Meet/YouTube Live link into
  `templates.join_url` (a small admin UI for this is the obvious next step). Class **recordings / on-demand library** are not built either, though the plans mention them. Adjust copy or build them.
- Rate limiting is in-memory (per instance): move to Redis if you run multiple instances.
- SQLite is fine for a single server; move to Postgres for horizontal scale.
- Add email/SMS (booking reminders, password reset) and email verification.
- Have the Privacy Policy and Terms reviewed by a lawyer; coach names and bios are placeholders.
