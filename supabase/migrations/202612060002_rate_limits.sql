-- Applied through the connected Supabase MCP.
begin;
create table public.api_rate_limits (key text primary key, hits integer not null default 0 check (hits >= 0), window_started_at timestamptz not null default now());
alter table public.api_rate_limits enable row level security;
revoke all on public.api_rate_limits from public, anon, authenticated;
grant all on public.api_rate_limits to service_role;
create or replace function public.consume_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare allowed boolean;
begin
  insert into public.api_rate_limits(key,hits,window_started_at) values (p_key,1,now())
  on conflict (key) do update set
    hits = case when public.api_rate_limits.window_started_at < now() - make_interval(secs => p_window_seconds) then 1 else public.api_rate_limits.hits + 1 end,
    window_started_at = case when public.api_rate_limits.window_started_at < now() - make_interval(secs => p_window_seconds) then now() else public.api_rate_limits.window_started_at end;
  select hits <= p_limit into allowed from public.api_rate_limits where key = p_key;
  return allowed;
end; $$;
revoke all on function public.consume_rate_limit(text,integer,integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer) to service_role;
commit;
