-- MHF reference number: MHF-00001 style, unique, auto-assigned. Already applied via Supabase migration add_mhf_ref_to_properties.
create sequence if not exists public.properties_mhf_ref_seq;
alter table public.properties add column if not exists mhf_ref text;
with numbered as (
  select id, row_number() over (order by created_at, id) as n from public.properties where mhf_ref is null
)
update public.properties p set mhf_ref = 'MHF-' || lpad(numbered.n::text, 5, '0') from numbered where p.id = numbered.id;
select setval('public.properties_mhf_ref_seq', (select count(*) from public.properties));
alter table public.properties alter column mhf_ref set default ('MHF-' || lpad(nextval('public.properties_mhf_ref_seq')::text, 5, '0'));
alter table public.properties alter column mhf_ref set not null;
create unique index if not exists properties_mhf_ref_key on public.properties (mhf_ref);
