-- Applied through the connected Supabase MCP.
begin;
drop policy if exists admin_users_read_admin on public.admin_users;
create policy admin_users_read_self on public.admin_users for select to authenticated using (user_id = (select auth.uid()));
create or replace function public.is_globalmates_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_globalmates_admin() from public, anon;
grant execute on function public.is_globalmates_admin() to authenticated;
commit;
