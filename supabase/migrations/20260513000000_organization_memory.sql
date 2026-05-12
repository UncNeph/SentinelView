-- SentinelView: append-only organizational memory (immutable captures per tenant)

create table if not exists public.organization_memory_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  captured_at timestamptz not null default now(),
  trigger_kind text not null
    check (trigger_kind in ('manual', 'scheduled', 'post_simulation', 'post_profiling', 'api', 'system')),
  label text,
  schema_version text not null default '1',
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists organization_memory_entries_org_captured_idx
  on public.organization_memory_entries (organization_id, captured_at desc);

comment on table public.organization_memory_entries is
  'Append-only resilience captures (JSON payload). No updates — immutability for audit and longitudinal compare.';

alter table public.organization_memory_entries enable row level security;

drop policy if exists "organization_memory_entries_select" on public.organization_memory_entries;
create policy "organization_memory_entries_select"
  on public.organization_memory_entries for select to authenticated
  using (organization_id = public.current_org_id());

drop policy if exists "organization_memory_entries_insert" on public.organization_memory_entries;
create policy "organization_memory_entries_insert"
  on public.organization_memory_entries for insert to authenticated
  with check (organization_id = public.current_org_id());
