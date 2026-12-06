-- Applied through the connected Supabase MCP.
begin;

create index if not exists admin_users_created_by_idx on public.admin_users (created_by);
create index if not exists applications_job_id_idx on public.applications (job_id);
create index if not exists applications_sponsor_id_idx on public.applications (sponsor_id);
create index if not exists jobs_created_by_idx on public.jobs (created_by);
create index if not exists reports_job_id_idx on public.reports (job_id);
create index if not exists reports_reporter_id_idx on public.reports (reporter_id);
create index if not exists reports_sponsor_id_idx on public.reports (sponsor_id);
create index if not exists site_settings_updated_by_idx on public.site_settings (updated_by);
create index if not exists sponsors_created_by_idx on public.sponsors (created_by);

drop policy if exists sponsors_public_verified on public.sponsors;
drop policy if exists sponsors_admin_all on public.sponsors;
create policy sponsors_public_verified on public.sponsors for select to anon using (is_published and is_verified and not is_demo);
create policy sponsors_authenticated_read on public.sponsors for select to authenticated using ((is_published and is_verified and not is_demo) or (select public.is_globalmates_admin()));
create policy sponsors_admin_insert on public.sponsors for insert to authenticated with check ((select public.is_globalmates_admin()));
create policy sponsors_admin_update on public.sponsors for update to authenticated using ((select public.is_globalmates_admin())) with check ((select public.is_globalmates_admin()));
create policy sponsors_admin_delete on public.sponsors for delete to authenticated using ((select public.is_globalmates_admin()));

drop policy if exists jobs_public_verified on public.jobs;
drop policy if exists jobs_admin_all on public.jobs;
create policy jobs_public_verified on public.jobs for select to anon using (is_published and is_verified and employer_verified and not is_demo);
create policy jobs_authenticated_read on public.jobs for select to authenticated using ((is_published and is_verified and employer_verified and not is_demo) or (select public.is_globalmates_admin()));
create policy jobs_admin_insert on public.jobs for insert to authenticated with check ((select public.is_globalmates_admin()));
create policy jobs_admin_update on public.jobs for update to authenticated using ((select public.is_globalmates_admin())) with check ((select public.is_globalmates_admin()));
create policy jobs_admin_delete on public.jobs for delete to authenticated using ((select public.is_globalmates_admin()));

drop policy if exists site_settings_admin_write on public.site_settings;
create policy site_settings_admin_insert on public.site_settings for insert to authenticated with check ((select public.is_globalmates_admin()));
create policy site_settings_admin_update on public.site_settings for update to authenticated using ((select public.is_globalmates_admin())) with check ((select public.is_globalmates_admin()));

commit;
