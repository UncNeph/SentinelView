-- SentinelView: multi-tenant core + RLS (apply via Supabase SQL editor or CLI)
-- Aligns with SentinelView MVP Build Kit schema; extends auth.users via profiles.

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  employee_count integer,
  compliance_targets jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  organization_id uuid references public.organizations (id) on delete set null,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  asset_type text not null,
  criticality text,
  vendor text,
  created_at timestamptz not null default now()
);

create table if not exists public.controls (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  control_name text not null,
  implementation_status text,
  evidence_status text,
  created_at timestamptz not null default now()
);

create table if not exists public.dependencies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  source_entity text not null,
  target_entity text not null,
  dependency_type text,
  created_at timestamptz not null default now()
);

create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  scenario_type text not null,
  trigger_conditions jsonb,
  severity text,
  created_at timestamptz not null default now()
);

create table if not exists public.findings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  scenario_id uuid references public.scenarios (id) on delete set null,
  impact_summary text,
  remediation_priority text,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  report_type text not null,
  generated_at timestamptz not null default now()
);

create index if not exists profiles_organization_id_idx on public.profiles (organization_id);

-- Tenant scope helper: SECURITY DEFINER so reads on profiles do not re-enter profiles RLS
-- (profiles_select calls current_org_id(); invoker here caused infinite recursion).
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

-- New Supabase Auth users get a profile row automatically
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name)
  values (new.id, 'owner', new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.assets enable row level security;
alter table public.controls enable row level security;
alter table public.dependencies enable row level security;
alter table public.scenarios enable row level security;
alter table public.findings enable row level security;
alter table public.reports enable row level security;

-- organizations
drop policy if exists "organizations_select_member" on public.organizations;
create policy "organizations_select_member"
  on public.organizations for select
  using (id = public.current_org_id());

drop policy if exists "organizations_insert_authenticated" on public.organizations;
create policy "organizations_insert_authenticated"
  on public.organizations for insert to authenticated
  with check (true);

drop policy if exists "organizations_update_member" on public.organizations;
create policy "organizations_update_member"
  on public.organizations for update to authenticated
  using (id = public.current_org_id())
  with check (id = public.current_org_id());

-- profiles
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

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
  on public.profiles for insert
  with check (id = auth.uid());

-- Tenant-scoped domain tables (ready for later phases)
drop policy if exists "assets_tenant_isolation" on public.assets;
create policy "assets_tenant_isolation"
  on public.assets for all
  using (organization_id = public.current_org_id())
  with check (organization_id = public.current_org_id());

drop policy if exists "controls_tenant_isolation" on public.controls;
create policy "controls_tenant_isolation"
  on public.controls for all
  using (organization_id = public.current_org_id())
  with check (organization_id = public.current_org_id());

drop policy if exists "dependencies_tenant_isolation" on public.dependencies;
create policy "dependencies_tenant_isolation"
  on public.dependencies for all
  using (organization_id = public.current_org_id())
  with check (organization_id = public.current_org_id());

drop policy if exists "scenarios_tenant_isolation" on public.scenarios;
create policy "scenarios_tenant_isolation"
  on public.scenarios for all
  using (organization_id = public.current_org_id())
  with check (organization_id = public.current_org_id());

drop policy if exists "findings_tenant_isolation" on public.findings;
create policy "findings_tenant_isolation"
  on public.findings for all
  using (organization_id = public.current_org_id())
  with check (organization_id = public.current_org_id());

drop policy if exists "reports_tenant_isolation" on public.reports;
create policy "reports_tenant_isolation"
  on public.reports for all
  using (organization_id = public.current_org_id())
  with check (organization_id = public.current_org_id());
