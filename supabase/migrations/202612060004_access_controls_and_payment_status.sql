-- Applied to the connected Supabase project through the Supabase MCP.
-- Keep this migration in source control to reproduce the production protections.
begin;

-- User profile edits are limited to fields exposed by the account form.
revoke insert on public.profiles from anon, authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name, country, avatar_path) on public.profiles to authenticated;

-- Application creation is performed by the authenticated API after validating
-- the member, terms, and listing. Clients must never choose status/payment fields.
revoke insert on public.applications from anon, authenticated;

create or replace function public.apply_dalipay_payment_result(
  p_payment_id uuid,
  p_external_id text,
  p_dalipay_uuid text,
  p_amount numeric,
  p_currency text,
  p_status text
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_payment public.payments%rowtype;
begin
  if p_status not in ('success', 'failed', 'cancelled', 'refunded', 'processing', 'pending') then
    raise exception 'Unsupported payment status';
  end if;

  select * into v_payment
  from public.payments
  where id = p_payment_id
  for update;

  if not found then
    raise exception 'Payment not found';
  end if;

  if v_payment.external_id <> p_external_id
     or v_payment.dalipay_uuid <> p_dalipay_uuid
     or v_payment.amount <> p_amount
     or v_payment.currency <> p_currency then
    raise exception 'Payment details do not match';
  end if;

  if v_payment.status in ('success', 'failed', 'cancelled', 'refunded') then
    return v_payment.status;
  end if;

  update public.payments
  set status = p_status,
      verified_amount = case when p_status = 'success' then v_payment.amount else verified_amount end,
      verified_currency = case when p_status = 'success' then v_payment.currency else verified_currency end,
      paid_at = case when p_status = 'success' then coalesce(paid_at, now()) else paid_at end
  where id = v_payment.id;

  if p_status = 'success' then
    update public.applications
    set status = 'paid', payment_status = 'paid'
    where id = v_payment.application_id and user_id = v_payment.user_id;
  elsif p_status in ('failed', 'cancelled') then
    update public.applications
    set status = 'pending', payment_status = 'failed'
    where id = v_payment.application_id
      and user_id = v_payment.user_id
      and payment_status <> 'paid';
  elsif p_status = 'refunded' then
    update public.applications
    set payment_status = 'refunded'
    where id = v_payment.application_id
      and user_id = v_payment.user_id
      and payment_status = 'paid';
  end if;

  return p_status;
end;
$$;

revoke all on function public.apply_dalipay_payment_result(uuid, text, text, numeric, text, text) from public, anon, authenticated;
grant execute on function public.apply_dalipay_payment_result(uuid, text, text, numeric, text, text) to service_role;

commit;
