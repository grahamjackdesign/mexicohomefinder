-- Run once in the Supabase SQL editor.
-- Imported listings are saved as hidden drafts, so 'draft' must be an allowed approval status.
alter table public.properties drop constraint if exists properties_approval_status_check;
alter table public.properties add constraint properties_approval_status_check
  check (approval_status in ('draft', 'pending', 'approved', 'resubmit', 'rejected'));

-- Optional check afterwards: lists every CHECK rule on the table (if another one rejects 'draft' on the "status" column, it shows here)
-- select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid = 'public.properties'::regclass and contype = 'c';
