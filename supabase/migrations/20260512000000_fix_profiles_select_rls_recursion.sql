-- Fix: Postgres error "infinite recursion detected in policy for relation profiles"
-- when profiles_select used EXISTS (select ... from profiles ...): same-table RLS
-- subqueries are treated as recursive even when logically safe.
--
-- Fix: keep tenant rule via public.current_org_id(), which MUST be SECURITY DEFINER
-- so its internal read of profiles bypasses RLS and does not re-enter profiles_select.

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

drop policy if exists "profiles_select" on public.profiles;

create policy "profiles_select"
  on public.profiles for select
  using (
    id = auth.uid()
    or (
      organization_id is not null
      and organization_id = public.current_org_id()
    )
  );
