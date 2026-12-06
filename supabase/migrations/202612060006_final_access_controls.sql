-- The later 202612060004_globalmates_access_and_payment_status migration
-- restored application INSERT for authenticated users. Keep creation server-side.
revoke insert on table public.applications from anon, authenticated;
revoke insert on table public.profiles from anon, authenticated;
