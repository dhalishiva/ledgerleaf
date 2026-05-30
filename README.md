# 🍃 LedgerLeaf

A **free, web-based accounting tool** — a modern, mobile-friendly alternative to
heavyweight desktop accounting software. Built with **Next.js + Supabase**, fully
free to host.

## What's inside

- **Marketing homepage** (`/`) — hero, features, how-it-works, pricing.
- **Web app** (`/app`) — login-gated accounting workspace:
  - **Dashboard** — key figures at a glance
  - **Ledgers** — Tally-style chart of accounts (groups pre-seeded)
  - **Vouchers** — payment / receipt / contra / journal / sales / purchase with a
    true double-entry form (Dr = Cr validation)
  - **Reports** — Trial Balance, Profit & Loss, Balance Sheet, Day Book (computed live)
  - **Inventory** — stock items with rate, quantity and value
- **Auth** — email + password via Supabase
- **Security** — Postgres Row Level Security: each user only sees their own data
- **Responsive** — sidebar on desktop, bottom-nav on mobile

## Tech stack

| Layer    | Choice                          | Cost |
|----------|---------------------------------|------|
| Frontend | Next.js 14 (App Router) + React | Free |
| Styling  | Tailwind CSS                    | Free |
| Backend  | Supabase (Postgres, Auth, RLS)  | Free tier |
| Hosting  | Vercel                          | Free tier |

## Quick start (local)

```bash
npm install
cp .env.local.example .env.local   # fill in your Supabase keys
npm run dev
```

Open http://localhost:3000

> **Full setup + deployment instructions are in [`docs/SETUP_AND_DEPLOY.md`](docs/SETUP_AND_DEPLOY.md).**

## Project structure

```
app/
  page.js              homepage
  login/page.js        auth
  app/
    layout.js          app shell (nav + company switcher)
    dashboard/         overview
    ledgers/           chart of accounts
    vouchers/          double-entry transactions
    reports/           TB / P&L / BS / Day Book
    inventory/         stock items
components/            context + shared UI
lib/                   Supabase clients
supabase/schema.sql    database schema + RLS (run once)
middleware.js          auth route protection
```

## Roadmap ideas

GST report generation (GSTR-1/3B), cost centres, multi-currency, PDF invoice
export, bank reconciliation, payroll, CSV import/export, multi-user companies.

---

Free & open. Built with Next.js + Supabase.
