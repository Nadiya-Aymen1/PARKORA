-- PARKORA Stage 4: admin-managed maintenance workers
-- Worker accounts/login are not required. Workers are municipal records managed by admins.

create table if not exists public.maintenance_workers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  specialty text not null,
  phone text,
  email text,
  status text not null default 'available' check (status in ('available', 'on_job', 'off_duty')),
  active_tasks integer not null default 0 check (active_tasks >= 0),
  completed_this_month integer not null default 0 check (completed_this_month >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.maintenance_workers enable row level security;

create policy "Admins can read maintenance workers"
  on public.maintenance_workers for select
  to authenticated
  using (public.is_admin());

create policy "Admins can add maintenance workers"
  on public.maintenance_workers for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update maintenance workers"
  on public.maintenance_workers for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete maintenance workers"
  on public.maintenance_workers for delete
  to authenticated
  using (public.is_admin());

alter table public.worker_assignments
  add column if not exists maintenance_worker_id uuid references public.maintenance_workers(id) on delete restrict,
  add column if not exists proof_photo_paths text[] not null default '{}',
  add column if not exists completion_notes text;

alter table public.worker_assignments alter column worker_id drop not null;

alter table public.maintenance_records
  add column if not exists maintenance_worker_id uuid references public.maintenance_workers(id) on delete restrict,
  add column if not exists proof_photo_paths text[] not null default '{}';

alter table public.maintenance_records alter column worker_id drop not null;

create index if not exists worker_assignments_maintenance_worker_idx
  on public.worker_assignments(maintenance_worker_id);

create policy "Admins can upload worker proof photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'repair-photos'
    and public.is_admin()
  );

create policy "Admins can read worker proof photos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'repair-photos'
    and public.is_admin()
  );
