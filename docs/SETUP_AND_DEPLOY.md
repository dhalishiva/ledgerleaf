# LedgerLeaf — Setup & Deployment Guide

This walks you from a fresh download to a **live site**, exactly in the order you
asked: **Supabase → GitHub → Vercel**. No prior DevOps experience needed.

---

## Part 1 — Set up Supabase (the free backend)

1. Go to **https://supabase.com** and sign up (free).
2. Click **New project**.
   - Name: `ledgerleaf` (anything)
   - Database password: pick a strong one and **save it somewhere**
   - Region: pick the one closest to your users
   - Click **Create new project** and wait ~2 minutes.

3. **Create the database tables.**
   - In the left menu open **SQL Editor → New query**.
   - Open the file `supabase/schema.sql` from this project, copy **all** of it,
     paste into the editor, and click **Run**.
   - You should see "Success". This creates all tables, security rules, and the
     trigger that auto-creates standard account groups for every new company.

4. **Get your API keys.**
   - Left menu → **Project Settings (gear icon) → API**.
   - Copy two values:
     - **Project URL** → this is your `NEXT_PUBLIC_SUPABASE_URL`
     - **anon public** key → this is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Keep this tab open; you'll paste these in Part 3.

5. **(Recommended) Make sign-up instant for testing.**
   - Left menu → **Authentication → Sign In / Providers → Email**.
   - Turn **OFF** "Confirm email" if you want users to sign in immediately without
     an email confirmation step. (Leave it on for production if you prefer.)

> ✅ Backend done.

---

## Part 2 — Put the code on GitHub

1. Create a free account at **https://github.com** if you don't have one.
2. Click **New repository**, name it `ledgerleaf`, keep it **Private** or Public,
   and click **Create repository** (don't add a README — we already have one).
3. On your computer, unzip this project, open a terminal **inside the folder**, and run:

```bash
git init
git add .
git commit -m "Initial commit: LedgerLeaf"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ledgerleaf.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username. (GitHub will show you the exact
URL on the repo page.)

> ✅ Code is on GitHub.

---

## Part 3 — Deploy to Vercel (the free host)

1. Go to **https://vercel.com** and **sign up with GitHub** (one click).
2. Click **Add New… → Project**.
3. Find your `ledgerleaf` repo and click **Import**.
4. Vercel auto-detects Next.js — leave build settings as-is.
5. Expand **Environment Variables** and add the two keys from Part 1, Step 4:

   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon public key |

6. Click **Deploy**. Wait ~1 minute.
7. You'll get a live URL like `https://ledgerleaf.vercel.app`. 🎉

> ✅ Your site is live.

---

## Part 4 — One important auth setting

So that login redirects work on your live domain:

1. In **Supabase → Authentication → URL Configuration**:
   - Set **Site URL** to your Vercel URL (e.g. `https://ledgerleaf.vercel.app`).
   - Under **Redirect URLs**, add the same URL.
2. Save.

---

## First run / how to use

1. Open your live site → click **Open app** → **Create one** to sign up.
2. After signing in, use the **company switcher** at the top to create your first
   company. Standard account groups are added automatically.
3. Go to **Ledgers** → add a few (e.g. *Cash*, *Sales*, *Rent*).
4. Go to **Vouchers** → **New voucher** → add debit & credit lines so they balance
   → **Save**.
5. Open **Reports** to see your Trial Balance, P&L and Balance Sheet update live.

---

## Updating the site later

Any time you change code:

```bash
git add .
git commit -m "describe your change"
git push
```

Vercel automatically rebuilds and redeploys. No extra steps.

---

## Troubleshooting

| Problem | Fix |
|--------|-----|
| "Invalid API key" / data won't load | Re-check the two env vars in Vercel match Supabase exactly, then redeploy. |
| Can't sign in after sign-up | Turn off "Confirm email" (Part 1, Step 5) or check the confirmation email. |
| Login doesn't redirect on live site | Set Site URL + Redirect URLs in Supabase (Part 4). |
| Tables missing | Re-run `supabase/schema.sql` in the SQL Editor. |
| Local dev: env not picked up | Make sure the file is named exactly `.env.local` in the project root. |

---

## Costs

Everything here runs comfortably on free tiers (Supabase free project + Vercel
hobby plan). You only pay if you outgrow them.
