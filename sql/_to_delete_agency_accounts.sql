-- Run once in the Supabase SQL editor (after agency_signups.sql).
alter table public.agency_signups add column if not exists company_name text;
alter table public.agency_signups add column if not exists agent_user_id uuid;
alter table public.agency_signups add column if not exists account_status text;  -- created | existing | failed
