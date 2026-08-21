create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  ruleset_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sim_current_state (
  sim_id uuid primary key references public.sims(id) on delete cascade,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  state_version bigint not null check (state_version >= 0),
  ruleset_version text not null,
  state_json jsonb not null,
  updated_at timestamptz not null default now(),
  constraint sim_current_state_identity check (
    coalesce(state_json->>'simId', sim_id::text) = sim_id::text
    and coalesce(state_json->>'userId', user_id::text) = user_id::text
  )
);

create table if not exists public.life_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sim_id uuid not null references public.sims(id) on delete cascade,
  event_kind text not null,
  source_surface text not null check (source_surface in ('CHATGPT_MCP','ANDROID_NATIVE','WEB','SYSTEM')),
  idempotency_key text not null,
  occurred_at timestamptz not null,
  recorded_at timestamptz not null default now(),
  ruleset_version text not null,
  resulting_state_version bigint not null check (resulting_state_version > 0),
  payload_json jsonb not null default '{}'::jsonb,
  supersedes_event_id uuid null references public.life_events(id) on delete set null,
  unique (user_id, idempotency_key, event_kind)
);

create index if not exists life_events_sim_version_idx on public.life_events(sim_id, resulting_state_version desc);
create index if not exists life_events_user_recorded_idx on public.life_events(user_id, recorded_at desc);

create table if not exists public.sim_state_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sim_id uuid not null references public.sims(id) on delete cascade,
  state_version bigint not null check (state_version >= 0),
  as_of timestamptz not null,
  ruleset_version text not null,
  state_json jsonb not null,
  created_at timestamptz not null default now(),
  unique (sim_id, state_version)
);

create table if not exists public.relationships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sim_id uuid not null references public.sims(id) on delete cascade,
  relationship_key text not null,
  target_name text not null,
  state_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (sim_id, relationship_key)
);

create table if not exists public.idempotency_keys (
  user_id uuid not null references auth.users(id) on delete cascade,
  idempotency_key text not null,
  command_hash text not null,
  response_json jsonb null,
  created_at timestamptz not null default now(),
  completed_at timestamptz null,
  primary key (user_id, idempotency_key)
);

create or replace function public.enforce_state_version_increment()
returns trigger
language plpgsql
as $$
begin
  if new.state_version <> old.state_version + 1 then
    raise exception 'state_version must increase exactly once: old %, new %', old.state_version, new.state_version
      using errcode = '40001';
  end if;
  return new;
end;
$$;

drop trigger if exists sim_current_state_version_guard on public.sim_current_state;
create trigger sim_current_state_version_guard
before update of state_version on public.sim_current_state
for each row execute function public.enforce_state_version_increment();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists sims_touch on public.sims;
create trigger sims_touch before update on public.sims for each row execute function public.touch_updated_at();
drop trigger if exists relationships_touch on public.relationships;
create trigger relationships_touch before update on public.relationships for each row execute function public.touch_updated_at();
