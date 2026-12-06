-- Applied to sma-website-builder (Dec 2026) as migration "developers_and_development_links".
-- Additive only. Kept here for the record / to recreate in another environment.

-- Developers (the companies behind large residential developments)
create table public.developers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  legal_name text,
  tagline text,
  tagline_en text,
  description text,
  description_en text,
  logo_url text,
  hero_image_url text,
  website_url text,
  year_founded integer check (year_founded is null or (year_founded between 1800 and 2100)),
  hq_city text,
  hq_state text,
  contact_email text,
  contact_phone text,
  contact_whatsapp text,
  meta_title text,
  meta_description text,
  is_active boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint developers_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

create trigger update_developers_updated_at
  before update on public.developers
  for each row execute function public.update_updated_at_column();

-- Public can read active developers. No write policies: writes happen only via the
-- service role in admin-gated API routes.
alter table public.developers enable row level security;
create policy "Anyone can view active developers"
  on public.developers for select to public
  using (is_active = true);

-- Developments: link to a developer and add project-level fields
alter table public.developments
  add column developer_id uuid references public.developers(id) on delete set null,
  add column stage text check (stage is null or stage in ('pre_sale','under_construction','ready','sold_out')),
  add column delivery_date date,
  add column total_units integer check (total_units is null or total_units >= 0),
  add column brochure_url text,
  add column tagline_en text,
  add column description_en text;

create index idx_developments_developer_id on public.developments(developer_id);

-- Properties: link each unit to its development. The developer is derived via the development.
alter table public.properties
  add column development_id uuid references public.developments(id) on delete set null;

create index idx_properties_development_id on public.properties(development_id)
  where development_id is not null;

-- Backfill from the old development_slug column (no property used it) and developer_name text
update public.properties p
set development_id = d.id
from public.developments d
where p.development_slug = d.slug and p.development_id is null;

insert into public.developers (slug, name)
select distinct trim(both '-' from regexp_replace(lower(trim(developer_name)), '[^a-z0-9]+', '-', 'g')), trim(developer_name)
from public.developments
where developer_name is not null and trim(developer_name) <> ''
on conflict (slug) do nothing;

update public.developments d
set developer_id = dv.id
from public.developers dv
where d.developer_id is null
  and d.developer_name is not null
  and dv.name = trim(d.developer_name);

-- NOT APPLIED (needs your OK): any logged-in user can insert/update/delete developments through
-- this policy. All app writes go through requireAdmin + the service role, so it can be dropped.
-- drop policy if exists "Authenticated users can manage developments" on public.developments;
