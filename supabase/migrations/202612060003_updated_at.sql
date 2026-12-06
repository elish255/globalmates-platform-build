-- Applied through the connected Supabase MCP.
begin;
create or replace function public.set_globalmates_updated_at() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end; $$;
revoke all on function public.set_globalmates_updated_at() from public, anon, authenticated;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_globalmates_updated_at();
create trigger sponsors_updated_at before update on public.sponsors for each row execute function public.set_globalmates_updated_at();
create trigger jobs_updated_at before update on public.jobs for each row execute function public.set_globalmates_updated_at();
create trigger applications_updated_at before update on public.applications for each row execute function public.set_globalmates_updated_at();
create trigger payments_updated_at before update on public.payments for each row execute function public.set_globalmates_updated_at();
create trigger reports_updated_at before update on public.reports for each row execute function public.set_globalmates_updated_at();
create trigger site_settings_updated_at before update on public.site_settings for each row execute function public.set_globalmates_updated_at();
commit;
