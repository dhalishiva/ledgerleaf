-- ============================================================
-- LedgerLeaf — Supabase schema
-- Run this in the Supabase SQL Editor (Database > SQL Editor).
-- It creates the accounting model + Row Level Security so each
-- user only sees their own company's data.
-- ============================================================

-- ---------- COMPANIES ----------
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  name text not null,
  financial_year_start date not null default date_trunc('year', now()),
  gstin text,
  state text,
  currency text not null default 'INR',
  created_at timestamptz not null default now()
);

-- ---------- LEDGER GROUPS ----------
-- Tally-style groups (Assets, Liabilities, Income, Expenses...)
create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  nature text not null check (nature in ('asset','liability','income','expense')),
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- LEDGERS ----------
create table if not exists ledgers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  group_id uuid references groups(id) on delete set null,
  name text not null,
  opening_balance numeric(16,2) not null default 0,
  opening_type text not null default 'debit' check (opening_type in ('debit','credit')),
  gstin text,
  created_at timestamptz not null default now()
);

-- ---------- VOUCHERS (transactions) ----------
create table if not exists vouchers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  vtype text not null check (vtype in ('payment','receipt','contra','journal','sales','purchase')),
  vdate date not null default now(),
  number text,
  narration text,
  total numeric(16,2) not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- VOUCHER ENTRIES (double-entry lines) ----------
create table if not exists voucher_entries (
  id uuid primary key default gen_random_uuid(),
  voucher_id uuid not null references vouchers(id) on delete cascade,
  ledger_id uuid not null references ledgers(id) on delete restrict,
  amount numeric(16,2) not null,            -- positive number
  dc text not null check (dc in ('debit','credit'))
);

-- ---------- INVENTORY (stock items) ----------
create table if not exists stock_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  unit text not null default 'pcs',
  rate numeric(16,2) not null default 0,
  quantity numeric(16,3) not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- INDEXES ----------
create index if not exists idx_groups_company on groups(company_id);
create index if not exists idx_ledgers_company on ledgers(company_id);
create index if not exists idx_vouchers_company on vouchers(company_id);
create index if not exists idx_entries_voucher on voucher_entries(voucher_id);
create index if not exists idx_stock_company on stock_items(company_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table companies enable row level security;
alter table groups enable row level security;
alter table ledgers enable row level security;
alter table vouchers enable row level security;
alter table voucher_entries enable row level security;
alter table stock_items enable row level security;

-- helper: does the current user own this company?
create or replace function owns_company(cid uuid)
returns boolean language sql security definer stable as $$
  select exists(
    select 1 from companies c where c.id = cid and c.owner = auth.uid()
  );
$$;

-- companies
drop policy if exists company_rw on companies;
create policy company_rw on companies
  using (owner = auth.uid())
  with check (owner = auth.uid());

-- groups
drop policy if exists groups_rw on groups;
create policy groups_rw on groups
  using (owns_company(company_id))
  with check (owns_company(company_id));

-- ledgers
drop policy if exists ledgers_rw on ledgers;
create policy ledgers_rw on ledgers
  using (owns_company(company_id))
  with check (owns_company(company_id));

-- vouchers
drop policy if exists vouchers_rw on vouchers;
create policy vouchers_rw on vouchers
  using (owns_company(company_id))
  with check (owns_company(company_id));

-- voucher entries (via parent voucher)
drop policy if exists entries_rw on voucher_entries;
create policy entries_rw on voucher_entries
  using (exists(select 1 from vouchers v where v.id = voucher_id and owns_company(v.company_id)))
  with check (exists(select 1 from vouchers v where v.id = voucher_id and owns_company(v.company_id)));

-- stock items
drop policy if exists stock_rw on stock_items;
create policy stock_rw on stock_items
  using (owns_company(company_id))
  with check (owns_company(company_id));

-- ============================================================
-- SEED DEFAULT GROUPS when a company is created
-- ============================================================
create or replace function seed_default_groups()
returns trigger language plpgsql security definer as $$
begin
  insert into groups (company_id, name, nature, is_primary) values
    (new.id, 'Capital Account', 'liability', true),
    (new.id, 'Loans (Liability)', 'liability', true),
    (new.id, 'Current Liabilities', 'liability', true),
    (new.id, 'Sundry Creditors', 'liability', false),
    (new.id, 'Fixed Assets', 'asset', true),
    (new.id, 'Current Assets', 'asset', true),
    (new.id, 'Sundry Debtors', 'asset', false),
    (new.id, 'Cash-in-hand', 'asset', false),
    (new.id, 'Bank Accounts', 'asset', false),
    (new.id, 'Sales Account', 'income', true),
    (new.id, 'Direct Income', 'income', true),
    (new.id, 'Indirect Income', 'income', true),
    (new.id, 'Purchase Account', 'expense', true),
    (new.id, 'Direct Expenses', 'expense', true),
    (new.id, 'Indirect Expenses', 'expense', true);
  return new;
end;
$$;

drop trigger if exists trg_seed_groups on companies;
create trigger trg_seed_groups
  after insert on companies
  for each row execute function seed_default_groups();
