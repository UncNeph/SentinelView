-- Operational profiling: structured JSONB sections per organization (tenant-isolated via RLS)

create table if not exists public.organization_operational_profiles (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  company_context jsonb not null default '{}'::jsonb,
  security_maturity jsonb not null default '{}'::jsonb,
  operational_dependencies jsonb not null default '{}'::jsonb,
  compliance_selection jsonb not null default '{}'::jsonb,
  asset_categorization jsonb not null default '{}'::jsonb,
  profiling_version text not null default '1',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists organization_operational_profiles_completed_at_idx
  on public.organization_operational_profiles (completed_at);

alter table public.organization_operational_profiles enable row level security;

drop policy if exists "operational_profiles_tenant_isolation"
  on public.organization_operational_profiles;
create policy "operational_profiles_tenant_isolation"
  on public.organization_operational_profiles for all
  using (organization_id = public.current_org_id())
  with check (organization_id = public.current_org_id());

create or replace function public.touch_organization_operational_profiles()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_touch_operational_profiles
  on public.organization_operational_profiles;

create trigger trg_touch_operational_profiles
  before update on public.organization_operational_profiles
  for each row execute procedure public.touch_organization_operational_profiles();
