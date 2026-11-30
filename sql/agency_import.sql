-- Run once in the Supabase SQL editor.
alter table public.properties add column if not exists source text;       -- 'import' for agency-site imports
alter table public.properties add column if not exists source_url text;   -- page the listing was copied from
create unique index if not exists properties_import_unique
  on public.properties (agent_user_id, source_url) where source_url is not null;
