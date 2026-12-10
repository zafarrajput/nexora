# NEXORA

NEXORA is a creator work, growth & problem-solving platform. It gives YouTube/TikTok creators one private workspace for seven jobs: daily workflow (tasks + goals), problem/challenge diagnosis, a content studio, growth diagnostics, promotion planning, security/audit, and an owner-only admin panel.

## Modules

| Route | Module | What it does |
|---|---|---|
| `/dashboard` | Dashboard | Tasks with priorities/due dates, goals with progress bars, today's focus workflow |
| `/challenges` | Challenges | Create a problem, run a 4-step diagnosis (define → measure → hypothesize → act), track steps to resolved |
| `/content-studio` | Content Studio | Deterministic hook/title scoring engine (0–100 + suggestions) and a content pipeline |
| `/growth-intelligence` | Growth Intelligence | CTR / retention / SEO diagnostics with a prioritized fix list, plus goals |
| `/promotion-planner` | Promotion Planner | Campaigns across channels with budgets, spend pacing and statuses |
| `/security` | Security Center | Audit log viewer + rate-limit/session/owner-lock rules |
| `/admin` | Admin Control Panel | **Owner only** — users, platform rules, feature flags, health |

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

No keys needed to start: the app runs in **local-first demo mode** (data persisted in `localStorage` via Zustand). Connect Supabase to make auth and data real.

## Connect Supabase (5 minutes)

1. Create a project at [supabase.com](https://supabase.com).
2. SQL Editor → paste all of `supabase/schema.sql` → Run. (First signup becomes the owner.)
3. Copy `.env.example` to `.env.local` and fill `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Set `NEXT_PUBLIC_OWNER_EMAIL` to your email — that account gets `role = 'owner'` and unlocks `/admin`.
5. Restart `npm run dev`, sign up with that email.

## Owner-only access (three layers)

1. **Middleware** (`src/middleware.ts`) — `/admin` requires the `nexora_role=owner` cookie set by the app layout; everything else under the app routes requires a session cookie.
2. **UI guard** (`src/features/auth/auth-guard.ts` + `AdminView`) — non-owners see a lock screen, never the panel.
3. **Database RLS** (`supabase/schema.sql`) — Postgres policies allow the owner full access and creators only their own rows. This is the layer that cannot be bypassed from the browser.

## PWA

Installable on Android/desktop: `public/manifest.json`, `public/sw.js` (offline page + runtime caching), PNG icons 72–512 in `public/icons/`, and an install prompt after the user completes a task.

## Deployment

Target: Cloudflare Pages/Workers or Vercel. Set the same env vars in the host dashboard. Add your domain, then update `NEXT_PUBLIC_APP_URL`.

## Owner checklist

- [ ] Create Supabase project → run `supabase/schema.sql`
- [ ] Fill `.env.local` (Supabase URL/anon key, owner email, app URL)
- [ ] Sign up with the owner email → confirm `/admin` opens
- [ ] Add Stripe/Paddle keys when monetization launches (placeholders already in `.env.example`)
- [ ] Point your domain at the host and set `NEXT_PUBLIC_APP_URL`
