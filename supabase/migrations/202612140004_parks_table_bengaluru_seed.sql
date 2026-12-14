-- PARKORA Stage 4: parks table bootstrap and Bengaluru prototype data
-- Safe to run when public.parks is missing or already empty.
-- This migration does not delete or replace existing parks.

create table if not exists public.parks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  district text not null,
  area_hectares numeric(10,2) not null default 0,
  health_score integer not null default 100 check (health_score between 0 and 100),
  amenities text[] not null default '{}',
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.parks enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'parks'
      and policyname = 'Anyone can read parks'
  ) then
    create policy "Anyone can read parks"
      on public.parks for select
      using (true);
  end if;
end;
$$;

insert into public.parks (
  name, district, area_hectares, health_score, amenities, latitude, longitude
)
select 'Cubbon Park', 'Central Bengaluru', 120.00, 88,
  array['Walking paths', 'Jogging track', 'Children play area', 'Public toilets'],
  12.9757, 77.5929
where not exists (select 1 from public.parks where name = 'Cubbon Park');

insert into public.parks (
  name, district, area_hectares, health_score, amenities, latitude, longitude
)
select 'Lalbagh Botanical Garden', 'South Bengaluru', 240.00, 92,
  array['Botanical garden', 'Lake', 'Walking paths', 'Museum'],
  12.9507, 77.5848
where not exists (select 1 from public.parks where name = 'Lalbagh Botanical Garden');

insert into public.parks (
  name, district, area_hectares, health_score, amenities, latitude, longitude
)
select 'Bannerghatta National Park', 'South Bengaluru', 650.00, 84,
  array['Nature trails', 'Wildlife viewing', 'Safari', 'Picnic area'],
  12.8009, 77.5770
where not exists (select 1 from public.parks where name = 'Bannerghatta National Park');

insert into public.parks (
  name, district, area_hectares, health_score, amenities, latitude, longitude
)
select 'Jayamahal Park', 'North Bengaluru', 5.20, 78,
  array['Playground', 'Benches', 'Walking track'],
  13.0048, 77.5907
where not exists (select 1 from public.parks where name = 'Jayamahal Park');

insert into public.parks (
  name, district, area_hectares, health_score, amenities, latitude, longitude
)
select 'Sankey Tank Park', 'West Bengaluru', 15.40, 86,
  array['Lake', 'Jogging track', 'Benches', 'Birdwatching'],
  13.0095, 77.5715
where not exists (select 1 from public.parks where name = 'Sankey Tank Park');

insert into public.parks (
  name, district, area_hectares, health_score, amenities, latitude, longitude
)
select 'Kaikondrahalli Lake Park', 'East Bengaluru', 18.00, 80,
  array['Lake', 'Nature trail', 'Birdwatching', 'Cycle track'],
  12.9165, 77.6787
where not exists (select 1 from public.parks where name = 'Kaikondrahalli Lake Park');
