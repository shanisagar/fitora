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
| `ADMIN_EMAIL` + `ADMIN_PASSWORD` | Admin account created on startup (password 10+ chars). Admins can **not** be created by public signup. |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Set both to switch from test payments to live Razorpay. |
| `NEXT_PUBLIC_WHATSAPP` | Number for the floating WhatsApp button. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for sitemap / metadata. |

## Roles: member, coach, admin
- **Admin** (`/admin`): create coaches, add/edit/pause classes, search members, grant plans, disable accounts, send password-reset links, edit plan prices, track leads, read the audit log.
- **Coach** (`/coach`): sees only their own classes for the next 7 days, pastes the Zoom/Meet/YouTube link per class date, and marks attendance. Coaches see attendee names only, never emails.
- **Coach login flow:** admin creates the coach and gets a one-time set-password link (valid 72h, stored hashed, single use) to send by WhatsApp/email. The same mechanism handles password resets for anyone.
- Stream links are only shown to members who booked that class, inside the live room 5 minutes before start.
- Every privileged API route checks the role on the server. Admins cannot disable or demote themselves.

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
| `POST /leads` | call-back requests |
| `GET /coach/schedule`, `PUT /coach/links`, `GET /coach/attendees`, `POST /coach/attendance` | coach role |
| `/admin/*` (stats, coaches, classes, members, plans, leads, audit) | admin role |
| `GET/POST /auth/invite` | activate account / set password from a one-time link |

## Before real launch (known gaps)
- **Live streaming is link-based.** Coaches paste a Zoom/Meet/YouTube Live link; there is no built-in video. Class **recordings / on-demand library** are not built, though the plans mention them. Adjust copy or build them.
- Rate limiting is in-memory (per instance): move to Redis if you run multiple instances.
- SQLite is fine for a single server; move to Postgres for horizontal scale.
- Add email/SMS (booking reminders, password reset) and email verification.
- Have the Privacy Policy and Terms reviewed by a lawyer; coach names and bios are placeholders.
