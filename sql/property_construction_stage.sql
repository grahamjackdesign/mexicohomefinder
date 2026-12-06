-- Applied to sma-website-builder (Dec 2026) as migration "property_construction_stage".
-- Per-home build stage, so one development can mix ready, under-construction and pre-sale homes.
-- NULL = not a new-build stage (normal resale / rental listing).
alter table public.properties
  add column construction_stage text check (construction_stage is null or construction_stage in ('pre_sale','under_construction','ready')),
  add column delivery_date date;
