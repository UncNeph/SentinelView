-- SentinelView: multi-tenant hardening (pilot readiness)
-- 1) organizations: creator attribution + narrow INSERT RLS
-- 2) profiles: prevent organization_id hopping via trigger + simpler RLS WITH CHECK

-- ---------------------------------------------------------------------------
-- 1. organizations.created_by
-- ---------------------------------------------------------------------------
alter table public.organizations
  add column if not exists created_by uuid references auth.users (id) on delete set null;

comment on column public.organizations.created_by is
  'Auth user who created this tenant row (onboarding). Used to constrain profile.organization_id claims.';

-- Backfill: first owner profile linked to each org (pilot / existing rows)
update public.organizations o
set created_by = p.id
from public.profiles p
where p.organization_id = o.id
  and p.role = 'owner'
  and o.created_by is null;

-- Default for new rows: current auth user when inserted via PostgREST
alter table public.organizations
  alter column created_by set default auth.uid();

create index if not exists organizations_created_by_idx
  on public.organizations (created_by);

-- ---------------------------------------------------------------------------
-- 2. organizations INSERT — only while user has no tenant yet; creator must match JWT
-- ---------------------------------------------------------------------------
drop policy if exists "organizations_insert_authenticated" on public.organizations;

create policy "organizations_insert_first_tenant"
  on public.organizations for insert to authenticated
  with check (
    created_by = auth.uid()
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.organization_id is null
    )
  );

-- ---------------------------------------------------------------------------
-- 3. profiles — organization_id transitions (SECURITY DEFINER trigger)
-- ---------------------------------------------------------------------------
create or replace function public.enforce_profile_organization_id_transition()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.organization_id is not distinct from new.organization_id then
    return new;
  end if;

  if new.organization_id is null then
    return new;
  end if;

  -- First claim only: from unassigned → org the user created (created_by = self)
  if old.organization_id is null then
    if exists (
      select 1
      from public.organizations o
      where o.id = new.organization_id
        and o.created_by = new.id
    ) then
      return new;
    end if;
    raise exception 'PROFILE_ORG_CLAIM_DENIED'
      using hint = 'organization_id may only be set to an organization you created while not yet assigned to a tenant.';
  end if;

  raise exception 'PROFILE_ORG_REASSIGN_DENIED'
    using hint = 'organization_id cannot be changed after onboarding. Contact support if you need a new workspace.';
end;
$$;

drop trigger if exists trg_enforce_profile_org_transition on public.profiles;

create trigger trg_enforce_profile_org_transition
  before update of organization_id on public.profiles
  for each row
  execute procedure public.enforce_profile_organization_id_transition();

-- ---------------------------------------------------------------------------
-- 4. profiles UPDATE RLS — self row only (column rules enforced by trigger)
-- ---------------------------------------------------------------------------
drop policy if exists "profiles_update_self" on public.profiles;

create policy "profiles_update_self"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- 5. organizations UPDATE — prevent created_by tampering
-- ---------------------------------------------------------------------------
create or replace function public.enforce_organizations_created_by_immutable()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.created_by is not distinct from new.created_by then
    return new;
  end if;
  -- Allow one-time backfill: null → creator (self)
  if old.created_by is null and new.created_by = auth.uid() then
    return new;
  end if;
  raise exception 'ORG_CREATED_BY_IMMUTABLE'
    using hint = 'organizations.created_by cannot be changed.';
end;
$$;

drop trigger if exists trg_organizations_created_by_immutable on public.organizations;

create trigger trg_organizations_created_by_immutable
  before update of created_by on public.organizations
  for each row
  execute procedure public.enforce_organizations_created_by_immutable();

-- ---------------------------------------------------------------------------
-- 6. organizations DELETE — creator may remove an orphan before any profile links to it (onboarding rollback)
-- ---------------------------------------------------------------------------
drop policy if exists "organizations_delete_creator_unlinked" on public.organizations;

create policy "organizations_delete_creator_unlinked"
  on public.organizations for delete to authenticated
  using (
    created_by = auth.uid()
    and not exists (
      select 1
      from public.profiles p
      where p.organization_id = organizations.id
    )
  );
