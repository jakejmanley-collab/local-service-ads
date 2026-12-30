-- Aretifi Pro: accounts, saved documents and automatic reminders.
-- Only the server (service role) can read or write these tables. Row level security is on
-- with no policies, so the public key in the website can't see anything here.

create table if not exists public.pro_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  status text not null default 'none',          -- Stripe's word: active, past_due, canceled...
  plan text,                                     -- month or year
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  period_end timestamptz,
  ends_at_period_end boolean not null default false,
  business jsonb not null default '{}'::jsonb,
  auto_remind boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pro_docs (
  id text primary key,                           -- same id as the shared link, /d/<id>
  user_id uuid not null references public.pro_accounts(user_id) on delete cascade,
  kind text not null,
  number text not null default '',
  customer_name text not null default '',
  customer_email text not null default '',
  customer_phone text not null default '',
  customer_address text not null default '',
  job_title text not null default '',
  total numeric(14,2) not null default 0,        -- for invoices, what was still owed when it was sent
  due_date date,
  status text not null default 'sent',           -- sent, viewed, approved
  remind boolean not null default true,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists pro_docs_user on public.pro_docs (user_id, created_at desc);
create index if not exists pro_docs_due on public.pro_docs (due_date) where kind = 'invoice' and paid_at is null;

-- One row per reminder. The primary key stops the same one going out twice.
create table if not exists public.pro_reminders (
  doc_id text not null references public.pro_docs(id) on delete cascade,
  stage text not null,
  sent_to text not null default '',
  state text not null default 'sending',         -- sending, sent, failed
  created_at timestamptz not null default now(),
  primary key (doc_id, stage)
);

alter table public.pro_accounts enable row level security;
alter table public.pro_docs enable row level security;
alter table public.pro_reminders enable row level security;
revoke all on public.pro_accounts, public.pro_docs, public.pro_reminders from anon, authenticated;
grant all on public.pro_accounts, public.pro_docs, public.pro_reminders to service_role;
