-- Applied to the connected Supabase project through the Supabase MCP.
-- A single application may have at most one in-flight collection.
create unique index if not exists payments_one_active_application
  on public.payments (application_id)
  where status in ('pending', 'processing');
