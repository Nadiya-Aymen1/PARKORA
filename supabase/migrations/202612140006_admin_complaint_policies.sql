-- PARKORA Admin complaint access
-- Run once in Supabase SQL Editor. RLS remains enabled.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role::text = 'admin'
  );
$$;

alter table public.complaints enable row level security;
alter table public.profiles enable row level security;

-- Existing citizen/admin policies are preserved where already present.
-- New policies use stable names and avoid granting all citizens admin access.

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'complaints'
      and policyname = 'Citizens can read own complaints'
  ) then
    create policy "Citizens can read own complaints"
      on public.complaints for select
      to authenticated
      using (reporter_id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'complaints'
      and policyname = 'Citizens can submit complaints'
  ) then
    create policy "Citizens can submit complaints"
      on public.complaints for insert
      to authenticated
      with check (reporter_id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'complaints'
      and policyname = 'Admins can read all complaints'
  ) then
    create policy "Admins can read all complaints"
      on public.complaints for select
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'complaints'
      and policyname = 'Admins can update complaint status'
  ) then
    create policy "Admins can update complaint status"
      on public.complaints for update
      to authenticated
      using (public.is_admin())
      with check (public.is_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and policyname = 'Users can read own profile'
  ) then
    create policy "Users can read own profile"
      on public.profiles for select
      to authenticated
      using (id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and policyname = 'Admins can read all profiles'
  ) then
    create policy "Admins can read all profiles"
      on public.profiles for select
      to authenticated
      using (public.is_admin());
  end if;
end;
$$;
