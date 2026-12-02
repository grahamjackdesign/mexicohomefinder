-- Run once in the Supabase SQL editor.
-- Powers the "Views" numbers on the agent dashboard.
create table if not exists public.property_views (
  id bigint generated always as identity primary key,
  property_id uuid not null references public.properties(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  visitor_hash text            -- sha256(ip + user agent), never the raw IP
);
create index if not exists property_views_property_idx on public.property_views (property_id, viewed_at desc);
alter table public.property_views enable row level security;
-- No public policies: only the service-role key (server) can read/write.

-- Enquiries are already saved in mhf_leads. This index makes the dashboard counts fast.
create index if not exists mhf_leads_property_idx on public.mhf_leads (property_id, created_at desc);
