-- Run once in the Supabase SQL editor.
-- AMPI-style market status. NULL = derive from listing_type (for_sale / for_rent).
-- Separate from `status` (draft/pending/active...), which still controls visibility.
alter table public.properties add column if not exists listing_status text;
alter table public.properties drop constraint if exists properties_listing_status_check;
alter table public.properties add constraint properties_listing_status_check
  check (listing_status is null or listing_status in
    ('for_sale','price_reduction','under_contract','sold','for_rent','rented'));

-- Carry over legacy statuses
update public.properties set listing_status = 'sold'           where status = 'sold'     and listing_status is null;
update public.properties set listing_status = 'rented'         where status = 'rented'   and listing_status is null;
update public.properties set listing_status = 'under_contract' where status in ('offer_received','lease_pending') and listing_status is null;
