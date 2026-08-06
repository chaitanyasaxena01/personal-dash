# PersonalDash — Personal Finance / Expense Tracker

A polished, resume-ready expense tracker dashboard built with **Next.js**, **TypeScript**, **Tailwind CSS**, **Zustand**, **React Hook Form + Zod**, and **Recharts**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![pnpm](https://img.shields.io/badge/pnpm-10-F69220?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

## Features

### Core
- **Add / Edit / Delete expenses** — modal form with validation (amount, category, date, payment method, notes)
- **Interactive dashboard** — Total spent, this month, average expense, remaining budget
- **Charts** — Pie (by category), Bar (monthly), Line (30-day trend)
- **Filters & search** — text search, date range, category multi-select, payment methods, amount range
- **Budget management** — overall + per-category monthly budgets with progress bars
- **Responsive design** — mobile-first layout for phone, tablet, and desktop
- **Dark / light mode** — system preference + manual toggle (persisted)
- **LocalStorage persistence** — data survives refresh (Zustand `persist`)
- **CSV export** — download filtered or full expense lists
- **Empty & loading states** — skeletons + helpful empty UI with demo data

### Nice-to-haves
- **Recurring expenses** — weekly / monthly / yearly markers
- **Keyboard shortcuts** — `N` add, `/` search, `?` shortcuts, `Esc` close
- **Print-friendly** styles

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 + custom design tokens |
| State | Zustand + LocalStorage persist |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Dates | date-fns |
| Icons | Lucide React |
| Theme | next-themes |
| Package manager | **pnpm** |
| Tests | Vitest |
| Deploy | Vercel-ready |

## Getting started

### Prerequisites
- Node.js 20+
- [pnpm](https://pnpm.io/) 9+

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Production build
pnpm build
pnpm start

# Lint
pnpm lint

# Unit tests
pnpm test
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout, theme, shell
│   ├── page.tsx                # Dashboard
│   ├── expenses/page.tsx       # Full expense list
│   ├── budget/page.tsx         # Budget management
│   └── globals.css             # Design tokens + dark mode
├── components/
│   ├── ui/                     # Button, Card, Modal, Input, …
│   ├── dashboard/              # Summary cards, charts, budget widget
│   ├── expenses/               # Form, list, filters
│   ├── budget/                 # Budget page view
│   └── layout/                 # Header, theme toggle, shortcuts
├── lib/
│   ├── utils.ts                # cn, currency, filter, CSV, summary
│   ├── validations.ts          # Zod schemas
│   ├── constants.ts            # Categories, payment methods
│   └── seed-data.ts            # Demo expenses
├── store/
│   └── useExpenseStore.ts      # Zustand store
├── types/
│   └── expense.ts
└── hooks/                      # (reserved)
```

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `N` | Open add-expense form |
| `/` | Focus search |
| `?` | Show shortcuts |
| `Esc` | Close modal |

## Challenges & solutions

1. **Hydration vs LocalStorage** — Zustand `persist` can mismatch SSR HTML. Fixed with a hydration flag + skeleton loaders until client rehydration completes.
2. **Chart empty states** — Recharts with zero data looks broken. Each chart has an explicit empty UI when there is nothing to plot.
3. **Accessible forms** — Labels, `aria-invalid`, role alerts on validation errors, focus traps via Escape on modals, and keyboard shortcuts that skip when typing in inputs.

## Resume bullets

- Built a responsive personal finance dashboard using Next.js, TypeScript, and Recharts that visualizes spending with interactive pie, bar, and line charts.
- Implemented complex filtering, form validation (React Hook Form + Zod), and persistent state with Zustand, supporting full CRUD operations.
- Focused on accessibility (WCAG-friendly forms, keyboard navigation) and polish (dark mode, empty/loading states, CSV export).
- Designed a clean, modern UI with dark/light mode and mobile-first layout using Tailwind CSS.

## Scripts (pnpm)

```bash
pnpm dev      # development
pnpm build    # production build
pnpm start    # start production server
pnpm lint     # ESLint
pnpm test     # Vitest unit tests
pnpm test:watch
```

## License

MIT — free to use for portfolio and learning.
