-- One-time, operator-run provisioning. Never call this from a public route.
-- Create and confirm the administrator's account through the app first.
-- Replace the UUID below with that confirmed auth.users.id before running.
insert into public.admin_users (user_id)
select id
from auth.users
where id = 'REPLACE_WITH_CONFIRMED_AUTH_USER_UUID'::uuid
  and phone_confirmed_at is not null
on conflict (user_id) do nothing;

-- Verify without exposing any private account data:
select exists (
  select 1 from public.admin_users
  where user_id = 'REPLACE_WITH_CONFIRMED_AUTH_USER_UUID'::uuid
) as administrator_provisioned;
