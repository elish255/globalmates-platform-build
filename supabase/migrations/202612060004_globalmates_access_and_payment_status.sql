-- Applied to the connected Supabase project through the Supabase MCP.
begin;

revoke all privileges on table public.profiles, public.applications, public.payments, public.notifications, public.reports, public.site_settings, public.admin_users, public.sponsors, public.jobs from public, anon, authenticated;
grant select, insert, update, delete on table public.sponsors, public.jobs to authenticated;
grant select on public.sponsors, public.jobs to anon;
grant select, update (full_name, country, avatar_path) on public.profiles to authenticated;
grant select, insert on public.applications to authenticated;
grant update (status, payment_status, admin_notes, updated_at) on public.applications to authenticated;
grant select on public.payments to authenticated;
grant select, insert on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant select, insert on public.reports to authenticated;
grant update (status, admin_notes, updated_at) on public.reports to authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update (key, value, updated_by, updated_at) on public.site_settings to authenticated;
grant select on public.admin_users to authenticated;
grant all privileges on table public.profiles, public.applications, public.payments, public.notifications, public.reports, public.site_settings, public.admin_users, public.sponsors, public.jobs to service_role;

drop policy if exists reports_insert_reporter on public.reports;
create policy reports_insert_reporter on public.reports for insert to authenticated
with check (
  reporter_id = (select auth.uid())
  and (
    (sponsor_id is not null and exists (
      select 1 from public.sponsors s
      where s.id = reports.sponsor_id and s.is_published and s.is_verified and not s.is_demo
    ))
    or
    (job_id is not null and exists (
      select 1 from public.jobs j
      where j.id = reports.job_id and j.is_published and j.is_verified and j.employer_verified and not j.is_demo
    ))
  )
);

create or replace function public.apply_dalipay_payment_status(
  p_payment_id uuid, p_dalipay_uuid text, p_external_id text,
  p_verified_amount numeric, p_verified_currency text, p_status text
)
returns table(payment_status text, payment_paid_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  v_payment public.payments%rowtype;
  v_now timestamptz := now();
begin
  if p_status not in ('success', 'failed', 'processing', 'cancelled', 'refunded') then
    raise exception 'Unsupported payment status';
  end if;

  select * into v_payment from public.payments where id = p_payment_id for update;
  if not found
    or v_payment.provider <> 'dalipay'
    or v_payment.dalipay_uuid is distinct from p_dalipay_uuid
    or v_payment.external_id is distinct from p_external_id
    or v_payment.amount is distinct from p_verified_amount
    or btrim(v_payment.currency::text) is distinct from p_verified_currency
  then raise exception 'Payment verification mismatch'; end if;

  if v_payment.status in ('success', 'failed', 'cancelled', 'refunded') then
    return query select v_payment.status, v_payment.paid_at;
    return;
  end if;

  if p_status = 'success' then
    update public.payments set status='success', verified_amount=v_payment.amount,
      verified_currency=v_payment.currency, paid_at=v_now, updated_at=v_now where id=p_payment_id;
    update public.applications set status='paid', payment_status='paid', updated_at=v_now
      where id=v_payment.application_id and user_id=v_payment.user_id;
  elsif p_status in ('failed','cancelled') then
    update public.payments set status=p_status, updated_at=v_now where id=p_payment_id;
    update public.applications
      set status=case when status='payment_pending' then 'pending' else status end,
          payment_status='failed', updated_at=v_now
      where id=v_payment.application_id and user_id=v_payment.user_id and payment_status <> 'paid';
  elsif p_status = 'refunded' then
    update public.payments set status='refunded', verified_amount=v_payment.amount,
      verified_currency=v_payment.currency, updated_at=v_now where id=p_payment_id;
    update public.applications set payment_status='refunded', updated_at=v_now
      where id=v_payment.application_id and user_id=v_payment.user_id;
  else
    update public.payments set status='processing', updated_at=v_now
      where id=p_payment_id and status in ('pending','processing');
  end if;

  return query select p.status, p.paid_at from public.payments p where p.id=p_payment_id;
end;
$$;
revoke all on function public.apply_dalipay_payment_status(uuid,text,text,numeric,text,text) from public, anon, authenticated;
grant execute on function public.apply_dalipay_payment_status(uuid,text,text,numeric,text,text) to service_role;
commit;
