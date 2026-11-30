-- READ-ONLY inventory. Run each block in the Supabase SQL editor and keep the results.
-- Nothing here changes data. Purpose: see what lives in `public` and what depends on it
-- before moving MHF tables into their own schema.

-- 1. Every table in public, with approximate row count and RLS status
select c.relname as table_name,
       c.reltuples::bigint as approx_rows,
       c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by c.relname;

-- 2. Foreign keys between tables (a moved table keeps its FKs, but see what links where)
select conrelid::regclass as from_table, confrelid::regclass as to_table, conname
from pg_constraint
where contype = 'f' and connamespace = 'public'::regnamespace
order by 1, 2;

-- 3. RLS policies (policy text that names `public.` or other tables must be reviewed)
select tablename, policyname, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 4. Functions and triggers in public (these may reference tables by name)
select p.proname as function_name, pg_get_functiondef(p.oid) as definition
from pg_proc p
where p.pronamespace = 'public'::regnamespace
order by p.proname;

select event_object_table as table_name, trigger_name, action_statement
from information_schema.triggers
where trigger_schema = 'public'
order by 1, 2;

-- 5. Views that read from public tables
select viewname, definition
from pg_views
where schemaname = 'public';

-- 6. Storage buckets (these are NOT affected by moving tables, listed for reference)
select id, name, public from storage.buckets order by name;
