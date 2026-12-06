-- Applied to the connected Supabase project through the Supabase MCP.
-- This source migration documents the GlobalMates schema. The connected project
-- already has this migration applied. See the database policies and constraints
-- below for the intended production contract.

begin;
create extension if not exists pgcrypto;

create table public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now(), created_by uuid references auth.users(id) on delete set null);
alter table public.admin_users enable row level security;
create or replace function public.is_globalmates_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.admin_users au where au.user_id = (select auth.uid())); $$;
revoke all on function public.is_globalmates_admin() from public, anon;
grant execute on function public.is_globalmates_admin() to authenticated;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null check (char_length(full_name) between 2 and 120),
 phone text not null check (char_length(phone) between 6 and 32),
 country text not null check (char_length(country) between 2 and 100),
 avatar_path text, birth_date date, adult_confirmed boolean not null default false,
 is_suspended boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create table public.sponsors (
 id uuid primary key default gen_random_uuid(), created_by uuid not null references public.admin_users(user_id) on delete restrict,
 display_name text not null check (char_length(display_name) between 2 and 100), country text not null,
 age smallint not null check (age between 18 and 120), introduction text not null check (char_length(introduction) <= 1000),
 about text not null check (char_length(about) <= 5000), interests text[] not null default '{}',
 connection_category text not null check (connection_category in ('Sugar Mommy','Sugar Daddy','Life Partner','Companionship')),
 expectations text, photo_path text, is_verified boolean not null default false, is_published boolean not null default false,
 is_demo boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.sponsors enable row level security;

create table public.jobs (
 id uuid primary key default gen_random_uuid(), created_by uuid not null references public.admin_users(user_id) on delete restrict,
 title text not null check (char_length(title) between 3 and 160), employer_name text not null, country text not null, location text not null,
 category text not null check (category in ('Domestic / Household Work','Factory Jobs','Elderly Care','Office Jobs')),
 salary numeric(12,2) not null check (salary >= 0), currency char(3) not null,
 pay_period text not null check (pay_period in ('monthly','weekly','hourly')),
 short_description text not null check (char_length(short_description) <= 800), description text not null check (char_length(description) <= 8000),
 requirements text[] not null default '{}', benefits text[] not null default '{}', working_hours text, accommodation text,
 contract_duration text, application_deadline date, image_path text, employer_verified boolean not null default false,
 is_verified boolean not null default false, is_published boolean not null default false, is_demo boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.jobs enable row level security;

create table public.applications (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
 sponsor_id uuid references public.sponsors(id) on delete restrict, job_id uuid references public.jobs(id) on delete restrict,
 status text not null default 'pending' check (status in ('pending','payment_pending','paid','under_review','approved','rejected')),
 payment_status text not null default 'not_required' check (payment_status in ('not_required','pending','paid','failed','refunded')),
 terms_accepted_at timestamptz, admin_notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint applications_one_target check ((sponsor_id is not null)::integer + (job_id is not null)::integer = 1),
 constraint applications_unique_sponsor unique (user_id, sponsor_id), constraint applications_unique_job unique (user_id, job_id)
);
alter table public.applications enable row level security;

create table public.payments (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete restrict,
 application_id uuid not null references public.applications(id) on delete restrict,
 amount numeric(12,2) not null check (amount > 0), currency char(3) not null, provider text not null default 'dalipay' check (provider = 'dalipay'),
 external_id text not null unique, dalipay_uuid text unique, idempotency_key text not null,
 status text not null default 'pending' check (status in ('pending','processing','success','failed','cancelled','refunded')),
 verified_amount numeric(12,2), verified_currency char(3), created_at timestamptz not null default now(), paid_at timestamptz,
 updated_at timestamptz not null default now(), unique (user_id, idempotency_key)
);
alter table public.payments enable row level security;

create table public.notifications (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade, title text not null, body text not null, read_at timestamptz, created_at timestamptz not null default now());
alter table public.notifications enable row level security;
create table public.reports (id uuid primary key default gen_random_uuid(), reporter_id uuid not null references public.profiles(id) on delete cascade, sponsor_id uuid references public.sponsors(id) on delete set null, job_id uuid references public.jobs(id) on delete set null, reason text not null check (char_length(reason) between 3 and 1000), status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')), admin_notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), constraint reports_one_target check ((sponsor_id is not null)::integer + (job_id is not null)::integer = 1));
alter table public.reports enable row level security;
create table public.site_settings (key text primary key, value jsonb not null, updated_by uuid references public.admin_users(user_id) on delete set null, updated_at timestamptz not null default now());
alter table public.site_settings enable row level security;

create index sponsors_public_idx on public.sponsors (is_published, is_verified, country, connection_category);
create index jobs_public_idx on public.jobs (is_published, is_verified, country, category);
create index applications_user_created_idx on public.applications (user_id, created_at desc);
create index applications_status_idx on public.applications (status, created_at desc);
create index payments_user_created_idx on public.payments (user_id, created_at desc);
create index payments_status_created_idx on public.payments (status, created_at desc);
create index notifications_user_created_idx on public.notifications (user_id, created_at desc);
create index reports_status_created_idx on public.reports (status, created_at desc);

create policy "profiles_read_self_or_admin" on public.profiles for select to authenticated using ((select auth.uid()) = id or (select public.is_globalmates_admin()));
create policy "profiles_insert_self" on public.profiles for insert to authenticated with check ((select auth.uid()) = id and is_suspended = false);
create policy "profiles_update_self_nonprivileged" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id and is_suspended = false);
create policy "admin_users_read_admin" on public.admin_users for select to authenticated using ((select public.is_globalmates_admin()));
create policy "sponsors_public_verified" on public.sponsors for select to anon, authenticated using (is_published and is_verified and not is_demo);
create policy "sponsors_admin_all" on public.sponsors for all to authenticated using ((select public.is_globalmates_admin())) with check ((select public.is_globalmates_admin()));
create policy "jobs_public_verified" on public.jobs for select to anon, authenticated using (is_published and is_verified and employer_verified and not is_demo);
create policy "jobs_admin_all" on public.jobs for all to authenticated using ((select public.is_globalmates_admin())) with check ((select public.is_globalmates_admin()));
create policy "applications_read_owner_admin" on public.applications for select to authenticated using (user_id = (select auth.uid()) or (select public.is_globalmates_admin()));
create policy "applications_insert_owner_valid_target" on public.applications for insert to authenticated with check (user_id = (select auth.uid()) and terms_accepted_at is not null and ((sponsor_id is not null and exists (select 1 from public.sponsors s where s.id = sponsor_id and s.is_published and s.is_verified and not s.is_demo)) or (job_id is not null and exists (select 1 from public.jobs j where j.id = job_id and j.is_published and j.is_verified and j.employer_verified and not j.is_demo))));
create policy "applications_admin_update" on public.applications for update to authenticated using ((select public.is_globalmates_admin())) with check ((select public.is_globalmates_admin()));
create policy "payments_read_owner_admin" on public.payments for select to authenticated using (user_id = (select auth.uid()) or (select public.is_globalmates_admin()));
create policy "notifications_read_owner_admin" on public.notifications for select to authenticated using (user_id = (select auth.uid()) or (select public.is_globalmates_admin()));
create policy "notifications_update_owner_read" on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "notifications_admin_insert" on public.notifications for insert to authenticated with check ((select public.is_globalmates_admin()));
create policy "reports_read_reporter_admin" on public.reports for select to authenticated using (reporter_id = (select auth.uid()) or (select public.is_globalmates_admin()));
create policy "reports_insert_reporter" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "reports_admin_update" on public.reports for update to authenticated using ((select public.is_globalmates_admin())) with check ((select public.is_globalmates_admin()));
create policy "site_settings_public_read" on public.site_settings for select to anon, authenticated using (key in ('brand','sponsor_service_fee','job_application_fee_policy','currencies','categories','homepage'));
create policy "site_settings_admin_write" on public.site_settings for all to authenticated using ((select public.is_globalmates_admin())) with check ((select public.is_globalmates_admin()));

grant select, insert, update on public.profiles to authenticated;
grant select on public.sponsors, public.jobs to anon, authenticated;
grant insert, update, delete on public.sponsors, public.jobs to authenticated;
grant select, insert, update on public.applications to authenticated;
grant select on public.payments to authenticated;
grant select, update on public.notifications to authenticated;
grant insert on public.notifications to authenticated;
grant select, insert, update on public.reports to authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
grant select on public.admin_users to authenticated;
grant all on public.profiles, public.sponsors, public.jobs, public.applications, public.payments, public.admin_users, public.notifications, public.reports, public.site_settings to service_role;

insert into public.site_settings (key,value) values ('brand','{"name":"GLOBALMATES","slogan":"Connections Beyond Borders."}'::jsonb),('sponsor_service_fee','{"amount":0,"currency":"TZS","enabled":false,"description":"No charge until a lawful administrative service is configured."}'::jsonb),('job_application_fee_policy','{"enabled":false,"note":"No applicant fee is collected. Fees are disabled pending jurisdiction-specific legal review."}'::jsonb),('currencies','["TZS","USD","EUR","GBP"]'::jsonb),('categories','{"sponsors":["Sugar Mommy","Sugar Daddy","Life Partner","Companionship"],"jobs":["Domestic / Household Work","Factory Jobs","Elderly Care","Office Jobs"]}'::jsonb),('homepage','{"headline":"Connections Beyond Borders.","subtitle":"Discover meaningful international connections and explore verified opportunities abroad."}'::jsonb) on conflict (key) do nothing;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('sponsor-photos','sponsor-photos',false,5242880,array['image/jpeg','image/png','image/webp']),('job-images','job-images',false,5242880,array['image/jpeg','image/png','image/webp']),('user-avatars','user-avatars',false,5242880,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "published sponsor photos readable" on storage.objects for select to anon, authenticated using (bucket_id = 'sponsor-photos' and exists (select 1 from public.sponsors s where s.id::text = (storage.foldername(name))[1] and s.is_published and s.is_verified and not s.is_demo));
create policy "admin manage sponsor photos" on storage.objects for all to authenticated using (bucket_id = 'sponsor-photos' and (select public.is_globalmates_admin())) with check (bucket_id = 'sponsor-photos' and (select public.is_globalmates_admin()));
create policy "published job images readable" on storage.objects for select to anon, authenticated using (bucket_id = 'job-images' and exists (select 1 from public.jobs j where j.id::text = (storage.foldername(name))[1] and j.is_published and j.is_verified and j.employer_verified and not j.is_demo));
create policy "admin manage job images" on storage.objects for all to authenticated using (bucket_id = 'job-images' and (select public.is_globalmates_admin())) with check (bucket_id = 'job-images' and (select public.is_globalmates_admin()));
create policy "avatar owner read" on storage.objects for select to authenticated using (bucket_id = 'user-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar owner insert" on storage.objects for insert to authenticated with check (bucket_id = 'user-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar owner update" on storage.objects for update to authenticated using (bucket_id = 'user-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'user-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar owner delete" on storage.objects for delete to authenticated using (bucket_id = 'user-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create or replace function public.handle_globalmates_user() returns trigger language plpgsql security definer set search_path = '' as $$ begin insert into public.profiles (id,full_name,phone,country,adult_confirmed) values (new.id,coalesce(nullif(new.raw_user_meta_data->>'full_name',''),'Member'),coalesce(nullif(new.raw_user_meta_data->>'phone',''),'pending'),coalesce(nullif(new.raw_user_meta_data->>'country',''),'pending'),coalesce((new.raw_user_meta_data->>'adult_confirmed')::boolean,false)) on conflict (id) do nothing; return new; end; $$;
revoke all on function public.handle_globalmates_user() from public, anon, authenticated;
drop trigger if exists on_globalmates_user_created on auth.users;
create trigger on_globalmates_user_created after insert on auth.users for each row execute function public.handle_globalmates_user();
commit;
