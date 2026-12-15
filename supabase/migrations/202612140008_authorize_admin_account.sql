-- PARKORA: authorize one existing authenticated account as admin
-- Run this in Supabase Dashboard -> SQL Editor.
-- It makes no account changes until you replace PASTE_THE_AUTH_USER_UUID.

-- Step 1: find the existing account UUID and email.
-- select id, email from auth.users order by created_at desc;

-- Step 2: replace PASTE_THE_AUTH_USER_UUID with one UUID returned above,
-- then run this statement only.
-- update public.profiles
-- set role = 'admin', updated_at = now()
-- where id = 'PASTE_THE_AUTH_USER_UUID';

-- Optional verification (run after the update):
-- select u.id, u.email, p.role
-- from auth.users u
-- left join public.profiles p on p.id = u.id
-- where u.id = 'PASTE_THE_AUTH_USER_UUID';
