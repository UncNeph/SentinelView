-- Fix: "stack depth limit exceeded" on profiles SELECT.
-- profiles_select referenced current_org_id(), which SELECTed profiles as SECURITY INVOKER,
-- re-entering RLS on profiles infinitely. Run this in Supabase SQL editor if the initial
-- migration was already applied without this fix.

create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organization_id
  from public.profiles
  where id = auth.uid();
$$;

revoke all on function public.current_org_id() from public;
grant execute on function public.current_org_id() to authenticated;
