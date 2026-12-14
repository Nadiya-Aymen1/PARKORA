-- PARKORA Stage 1 foundation
-- Run this once in Supabase Dashboard -> SQL Editor.

create type public.user_role as enum ('citizen', 'admin', 'worker');
create type public.complaint_category as enum (
  'lighting', 'benches', 'playground', 'litter',
  'vegetation', 'water', 'pathways', 'other'
);
create type public.complaint_status as enum (
  'submitted', 'under_review', 'assigned',
  'in_progress', 'resolved', 'rejected'
);
create type public.severity_level as enum ('low', 'medium', 'high', 'critical');
create type public.assignment_status as enum ('assigned', 'accepted', 'in_progress', 'completed', 'cancelled');
create type public.maintenance_status as enum ('draft', 'submitted', 'approved', 'rejected');

create sequence if not exists public.complaint_reference_sequence start 1000;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.user_role not null default 'citizen',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default ('CMP-' || lpad(nextval('public.complaint_reference_sequence')::text, 4, '0')),
  reporter_id uuid not null references public.profiles(id) on delete restrict,
  park_id uuid not null references public.parks(id) on delete restrict,
  title text not null,
  description text not null,
  category public.complaint_category not null,
  severity public.severity_level not null default 'medium',
  status public.complaint_status not null default 'submitted',
  photo_paths text[] not null default '{}',
  latitude double precision,
  longitude double precision,
  ai_category public.complaint_category,
  ai_severity public.severity_level,
  ai_confidence numeric(5,4),
  duplicate_of uuid references public.complaints(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.worker_assignments (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  worker_id uuid not null references public.profiles(id) on delete restrict,
  assigned_by uuid not null references public.profiles(id) on delete restrict,
  status public.assignment_status not null default 'assigned',
  due_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (complaint_id, worker_id)
);

create table if not exists public.maintenance_records (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  worker_id uuid not null references public.profiles(id) on delete restrict,
  assignment_id uuid references public.worker_assignments(id) on delete set null,
  status public.maintenance_status not null default 'draft',
  description text,
  materials text,
  hours_worked numeric(6,2) check (hours_worked is null or hours_worked >= 0),
  before_photo_paths text[] not null default '{}',
  after_photo_paths text[] not null default '{}',
  submitted_at timestamptz,
  approved_at timestamptz,
  approved_by uuid references public.profiles(id),
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists complaints_reporter_idx on public.complaints(reporter_id);
create index if not exists complaints_park_idx on public.complaints(park_id);
create index if not exists complaints_status_idx on public.complaints(status);
create index if not exists complaints_created_idx on public.complaints(created_at desc);
create index if not exists worker_assignments_worker_idx on public.worker_assignments(worker_id);
create index if not exists worker_assignments_complaint_idx on public.worker_assignments(complaint_id);
create index if not exists maintenance_complaint_idx on public.maintenance_records(complaint_id);
create index if not exists maintenance_worker_idx on public.maintenance_records(worker_id);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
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
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() = 'admin';
$$;

create or replace function public.is_worker()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() = 'worker';
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.handle_updated_at();

create trigger parks_updated_at
before update on public.parks
for each row execute function public.handle_updated_at();

create trigger complaints_updated_at
before update on public.complaints
for each row execute function public.handle_updated_at();

create trigger worker_assignments_updated_at
before update on public.worker_assignments
for each row execute function public.handle_updated_at();

create trigger maintenance_records_updated_at
before update on public.maintenance_records
for each row execute function public.handle_updated_at();

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.parks enable row level security;
alter table public.complaints enable row level security;
alter table public.worker_assignments enable row level security;
alter table public.maintenance_records enable row level security;

-- Profiles
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy "Admins can read all profiles"
  on public.profiles for select
  to authenticated
  using (public.is_admin());

create policy "Users can update their own profile name and phone"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = public.current_user_role()
  );

create policy "Admins can update profiles"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Parks: public read, admin write
create policy "Anyone can read parks"
  on public.parks for select
  using (true);

create policy "Admins can insert parks"
  on public.parks for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update parks"
  on public.parks for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete parks"
  on public.parks for delete
  to authenticated
  using (public.is_admin());

-- Complaints
create policy "Citizens can read their own complaints"
  on public.complaints for select
  to authenticated
  using (reporter_id = auth.uid());

create policy "Admins can read all complaints"
  on public.complaints for select
  to authenticated
  using (public.is_admin());

create policy "Assigned workers can read complaints"
  on public.complaints for select
  to authenticated
  using (
    exists (
      select 1
      from public.worker_assignments assignment
      where assignment.complaint_id = complaints.id
        and assignment.worker_id = auth.uid()
    )
  );

create policy "Citizens can create their own complaints"
  on public.complaints for insert
  to authenticated
  with check (
    reporter_id = auth.uid()
    and public.current_user_role() = 'citizen'
  );

create policy "Admins can create complaints"
  on public.complaints for insert
  to authenticated
  with check (public.is_admin());

create policy "Citizens can edit draft complaints only"
  on public.complaints for update
  to authenticated
  using (
    reporter_id = auth.uid()
    and status in ('submitted', 'under_review')
  )
  with check (
    reporter_id = auth.uid()
    and status in ('submitted', 'under_review')
  );

create policy "Admins can update complaints"
  on public.complaints for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Worker assignments
create policy "Admins can read all assignments"
  on public.worker_assignments for select
  to authenticated
  using (public.is_admin());

create policy "Workers can read their assignments"
  on public.worker_assignments for select
  to authenticated
  using (worker_id = auth.uid());

create policy "Admins can create assignments"
  on public.worker_assignments for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update assignments"
  on public.worker_assignments for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Workers can update their own assignments"
  on public.worker_assignments for update
  to authenticated
  using (worker_id = auth.uid())
  with check (
    worker_id = auth.uid()
    and status in ('accepted', 'in_progress', 'completed')
  );

create policy "Admins can delete assignments"
  on public.worker_assignments for delete
  to authenticated
  using (public.is_admin());

-- Maintenance records
create policy "Admins can read all maintenance records"
  on public.maintenance_records for select
  to authenticated
  using (public.is_admin());

create policy "Workers can read their maintenance records"
  on public.maintenance_records for select
  to authenticated
  using (worker_id = auth.uid());

create policy "Citizens can read maintenance for their complaints"
  on public.maintenance_records for select
  to authenticated
  using (
    exists (
      select 1
      from public.complaints complaint
      where complaint.id = maintenance_records.complaint_id
        and complaint.reporter_id = auth.uid()
    )
  );

create policy "Assigned workers can create maintenance records"
  on public.maintenance_records for insert
  to authenticated
  with check (
    worker_id = auth.uid()
    and exists (
      select 1
      from public.worker_assignments assignment
      where assignment.complaint_id = maintenance_records.complaint_id
        and assignment.worker_id = auth.uid()
    )
  );

create policy "Workers can update their draft or submitted records"
  on public.maintenance_records for update
  to authenticated
  using (
    worker_id = auth.uid()
    and status in ('draft', 'submitted')
  )
  with check (
    worker_id = auth.uid()
    and status in ('draft', 'submitted')
  );

create policy "Admins can update maintenance records"
  on public.maintenance_records for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Optional photo buckets for future citizen and worker uploads
insert into storage.buckets (id, name, public)
values ('complaint-photos', 'complaint-photos', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('repair-photos', 'repair-photos', false)
on conflict (id) do nothing;

create policy "Users can upload files under their own complaint folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'complaint-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can read their own complaint photo folders"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'complaint-photos'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

create policy "Workers can upload repair photos under their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'repair-photos'
    and public.is_worker()
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Admins and assigned workers can read repair photos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'repair-photos'
    and (
      public.is_admin()
      or (
        public.is_worker()
        and (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  );
