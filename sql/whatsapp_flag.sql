-- Run once in the Supabase SQL editor.
-- Flags whether the agent's phone number is on WhatsApp (ticked on /agencias).
alter table public.agency_signups add column if not exists whatsapp boolean not null default false;
alter table public.agent_users    add column if not exists whatsapp boolean not null default false;
alter table public.properties     add column if not exists contact_whatsapp boolean not null default false;

-- Optional backfill: properties already imported from a signup that ticked WhatsApp.
-- update public.properties p set contact_whatsapp = true
--   from public.agency_signups s
--  where s.agent_user_id = p.agent_user_id and s.whatsapp and p.contact_phone = s.phone;
