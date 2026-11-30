-- Run once in the Supabase SQL editor.
create table if not exists public.agency_signups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  website_url text not null,
  consent_import boolean not null,
  consent_text text not null,
  terms_version text not null,
  lang text,
  ip_hash text,
  user_agent text,
  utm jsonb,
  status text not null default 'new',  -- new | contacted | imported | declined
  company_name text,
  agent_user_id uuid,
  account_status text                  -- created | existing | failed
);
create index if not exists agency_signups_email_idx on public.agency_signups (lower(email));
alter table public.agency_signups enable row level security;
-- No public policies: only the service-role key (server) can read/write.
