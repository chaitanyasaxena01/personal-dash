# PersonalDash — Personal Finance / Expense Tracker

A full-featured personal finance dashboard built for portfolio impact: **data visualization**, **CRUD + validation**, **multi-currency**, **goals**, **recurring expenses**, **receipts**, **auth + optional cloud sync**, and **CI**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![pnpm](https://img.shields.io/badge/pnpm-10-F69220?style=flat-square)
![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

**Repo:** [github.com/chaitanyasaxena01/personal-dash](https://github.com/chaitanyasaxena01/personal-dash)

## Features

### Core
- Add / Edit / Delete expenses (modal, React Hook Form + Zod)
- Dashboard summary cards + Recharts (pie, bar, line)
- Filters: search, dates, categories, payment methods, currencies
- Monthly budgets (overall + per category) with progress bars
- Responsive layout + dark/light mode (next-themes)
- LocalStorage persistence (Zustand persist)
- CSV export
- Empty states + skeleton loaders

### Advanced (portfolio upgrades)
| Feature | Details |
|---------|---------|
| **Auth** | Email/password + Google via Supabase; local/demo login without config |
| **Cloud sync** | Push/pull expense+budget+goals JSON when signed in with Supabase |
| **Recurring engine** | Weekly/monthly/yearly series auto-materialize due instances |
| **Multi-currency** | USD/EUR/GBP/INR/JPY/CAD/AUD, base currency, live rates (Frankfurter) |
| **Receipts** | Client-side compressed image upload + preview |
| **Goals / savings** | Targets, contributions, progress UI (`/goals`) |
| **Analytics** | MoM change, top merchants, budget alerts at 80%+, currency mix |
| **Keyboard shortcuts** | `N` add, `/` search, `?` help, `Esc` close |
| **CI** | GitHub Actions: `pnpm lint` · `pnpm test` · `pnpm build` |

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 |
| State | Zustand + LocalStorage |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Auth / DB | Supabase (optional) |
| Package manager | **pnpm** |
| Tests | Vitest |
| CI | GitHub Actions |
| Deploy | Vercel-ready (`vercel.json`) |

## Quick start (pnpm)

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test
pnpm build
pnpm lint
```

## Supabase setup (optional cloud)

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL editor.
3. Enable **Email** auth (and **Google** if desired).
4. Copy `.env.example` → `.env.local` and fill:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

5. Restart `pnpm dev`. Use **Sign in** → cloud push/pull in the header.

Without env vars the app still works fully offline.

## Routes

| Path | Page |
|------|------|
| `/` | Dashboard + insights |
| `/expenses` | Full list, filters, export |
| `/budget` | Budgets + currency settings |
| `/goals` | Savings goals |
| `/analytics` | Deep charts + MoM + merchants |
| `/auth` | Sign in / sign up / demo user |

## Project structure

```
src/
├── app/                 # App Router pages + auth callback
├── components/
│   ├── analytics/
│   ├── auth/
│   ├── budget/
│   ├── dashboard/       # cards, charts, insights
│   ├── expenses/
│   ├── goals/
│   ├── layout/
│   ├── settings/        # multi-currency
│   └── ui/
├── lib/
│   ├── analytics.ts
│   ├── currency.ts
│   ├── recurring.ts
│   ├── receipt.ts
│   ├── supabase/
│   └── validations.ts
├── store/               # expense + auth Zustand stores
└── types/
supabase/schema.sql
.github/workflows/ci.yml
```

## Deploy to Vercel

1. Import the GitHub repo in Vercel.
2. Framework: Next.js · Install: `pnpm install` · Build: `pnpm build`.
3. Add Supabase env vars if using cloud auth.
4. Deploy — then put the live URL on your resume.

## Resume bullets

- Built a multi-currency personal finance dashboard (Next.js, TypeScript, Recharts) with interactive charts, budget alerts, and MoM analytics.
- Implemented full CRUD with React Hook Form + Zod, recurring expense generation, receipt attachments, and savings goals.
- Added optional Supabase auth + cloud sync with RLS-ready schema, plus offline LocalStorage fallback.
- Shipped CI with GitHub Actions (lint, Vitest, production build) and Vercel-ready pnpm tooling.

## Challenges & solutions

1. **SSR vs LocalStorage** — hydration flag + skeletons until Zustand rehydrates.
2. **Multi-currency totals** — store original amount + `amountInBase` recomputed when base currency/rates change.
3. **Recurring without a cron** — on load, materialize missing series instances through today (capped iterations).
4. **Optional backend** — app is fully usable offline; Supabase layers on only when env is present.

## License

MIT
