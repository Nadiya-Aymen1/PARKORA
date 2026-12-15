-- PARKORA citizen prototype: four Bengaluru parks + complaint support
-- Run once in Supabase Dashboard -> SQL Editor.
-- Existing records are never deleted.

create sequence if not exists public.complaint_reference_sequence start 1;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'citizen' check (role in ('citizen', 'admin')),
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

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

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default ('PKR-' || lpad(nextval('public.complaint_reference_sequence')::text, 3, '0')),
  reporter_id uuid not null references public.profiles(id) on delete restrict,
  park_id uuid not null references public.parks(id) on delete restrict,
  title text not null,
  description text not null,
  category text not null default 'other',
  severity text not null default 'medium',
  status text not null default 'submitted',
  photo_paths text[] not null default '{}',
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.complaints enable row level security;

create or replace function public.handle_new_citizen_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    'citizen'
  )
  on conflict (id) do update
  set full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_citizen on auth.users;

create trigger on_auth_user_created_citizen
after insert on auth.users
for each row execute function public.handle_new_citizen_profile();

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'parks' and policyname = 'Anyone can read parks'
  ) then
    create policy "Anyone can read parks" on public.parks for select using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'Users can read own profile'
  ) then
    create policy "Users can read own profile" on public.profiles for select to authenticated using (id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'complaints' and policyname = 'Citizens can read own complaints'
  ) then
    create policy "Citizens can read own complaints" on public.complaints for select to authenticated using (reporter_id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'complaints' and policyname = 'Citizens can submit complaints'
  ) then
    create policy "Citizens can submit complaints" on public.complaints for insert to authenticated with check (reporter_id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'Admins can read all profiles'
  ) then
    create policy "Admins can read all profiles"
      on public.profiles for select to authenticated
      using (exists (select 1 from public.profiles admin_profile where admin_profile.id = auth.uid() and admin_profile.role::text = 'admin'));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'complaints' and policyname = 'Admins can read all complaints'
  ) then
    create policy "Admins can read all complaints"
      on public.complaints for select to authenticated
      using (exists (select 1 from public.profiles admin_profile where admin_profile.id = auth.uid() and admin_profile.role::text = 'admin'));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'complaints' and policyname = 'Admins can update complaints'
  ) then
    create policy "Admins can update complaints"
      on public.complaints for update to authenticated
      using (exists (select 1 from public.profiles admin_profile where admin_profile.id = auth.uid() and admin_profile.role::text = 'admin'))
      with check (exists (select 1 from public.profiles admin_profile where admin_profile.id = auth.uid() and admin_profile.role::text = 'admin'));
  end if;
end;
$$;

insert into public.parks (name, district, area_hectares, health_score, amenities, latitude, longitude)
select 'Cubbon Park', 'Central Bengaluru', 120.00, 88,
  array['Walking paths', 'Jogging track', 'Children play area', 'Public toilets'], 12.9757, 77.5929
where not exists (select 1 from public.parks where name = 'Cubbon Park');

insert into public.parks (name, district, area_hectares, health_score, amenities, latitude, longitude)
select 'Lalbagh Botanical Garden', 'Mavalli, Bengaluru', 240.00, 92,
  array['Botanical garden', 'Lake', 'Walking paths', 'Museum'], 12.9507, 77.5848
where not exists (select 1 from public.parks where name = 'Lalbagh Botanical Garden');

insert into public.parks (name, district, area_hectares, health_score, amenities, latitude, longitude)
select 'Jaya Prakash Narayana Park (JP Park)', 'Mathikere, Bengaluru', 85.00, 82,
  array['Lake', 'Garden', 'Walking track', 'Public seating'], 13.0510, 77.5770
where not exists (select 1 from public.parks where name = 'Jaya Prakash Narayana Park (JP Park)');

insert into public.parks (name, district, area_hectares, health_score, amenities, latitude, longitude)
select 'Bugle Rock Park', 'Basavanagudi, Bengaluru', 2.80, 79,
  array['Rock formations', 'Benches', 'Walking area', 'Public seating'], 12.9418, 77.5736
where not exists (select 1 from public.parks where name = 'Bugle Rock Park');

insert into public.profiles (id, full_name, role)
select
  auth_user.id,
  coalesce(auth_user.raw_user_meta_data->>'full_name', auth_user.raw_user_meta_data->>'name'),
  'citizen'
from auth.users auth_user
on conflict (id) do nothing;

create index if not exists complaints_reporter_idx on public.complaints(reporter_id);
create index if not exists complaints_park_idx on public.complaints(park_id);
create index if not exists complaints_created_idx on public.complaints(created_at desc);
