-- PARKORA Storage and admin setup
-- Run once in Supabase SQL Editor.
-- RLS remains enabled. Existing records are not deleted.

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'complaint-photos',
  'complaint-photos',
  false,
  10485760,
  array['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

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

alter table public.profiles enable row level security;
alter table public.complaints enable row level security;

-- Citizen: insert their own complaint photo under their user-id folder.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'Citizens upload complaint photos'
  ) then
    create policy "Citizens upload complaint photos"
      on storage.objects for insert
      to authenticated
      with check (
        bucket_id = 'complaint-photos'
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;
end;
$$;

-- Citizen: read only their own complaint photos.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'Citizens read own complaint photos'
  ) then
    create policy "Citizens read own complaint photos"
      on storage.objects for select
      to authenticated
      using (
        bucket_id = 'complaint-photos'
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;
end;
$$;

-- Admin: read all complaint photos.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'Admins read complaint photos'
  ) then
    create policy "Admins read complaint photos"
      on storage.objects for select
      to authenticated
      using (
        bucket_id = 'complaint-photos'
        and public.is_admin()
      );
  end if;
end;
$$;

-- Citizens submit and read only their own complaints.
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
end;
$$;

-- Authorized admins read all complaints and update status.
do $$
begin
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
end;
$$;
