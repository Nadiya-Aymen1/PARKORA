-- PARKORA Stage 2 authentication support
-- Run once after Stage 1.

create or replace function public.assign_user_role(target_user_id uuid, target_role public.user_role)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only administrators can assign roles';
  end if;

  update public.profiles
  set role = target_role,
      updated_at = now()
  where id = target_user_id;

  if not found then
    raise exception 'User profile not found';
  end if;
end;
$$;

revoke all on function public.assign_user_role(uuid, public.user_role) from public;
grant execute on function public.assign_user_role(uuid, public.user_role) to authenticated;

comment on function public.assign_user_role(uuid, public.user_role) is
  'Assigns a citizen, admin or worker role. Callable only by an existing administrator.';
