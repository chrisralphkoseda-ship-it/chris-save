create or replace function public.enforce_state_version_increment()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.state_version <> old.state_version + 1 then
    raise exception 'state_version must increase exactly once: old %, new %', old.state_version, new.state_version using errcode = '40001';
  end if;
  return new;
end;
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

drop policy if exists "profiles_owner_read" on public.profiles;
create policy "profiles_owner_read" on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "sims_owner_read" on public.sims;
create policy "sims_owner_read" on public.sims for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "events_owner_read" on public.life_events;
create policy "events_owner_read" on public.life_events for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "current_state_owner_read" on public.sim_current_state;
create policy "current_state_owner_read" on public.sim_current_state for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "snapshots_owner_read" on public.sim_state_snapshots;
create policy "snapshots_owner_read" on public.sim_state_snapshots for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "relationships_owner_read" on public.relationships;
create policy "relationships_owner_read" on public.relationships for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "idempotency_owner_read" on public.idempotency_keys;
create policy "idempotency_owner_read" on public.idempotency_keys for select to authenticated using ((select auth.uid()) = user_id);

create index if not exists life_events_supersedes_event_idx on public.life_events(supersedes_event_id);
create index if not exists relationships_user_idx on public.relationships(user_id);
create index if not exists snapshots_user_idx on public.sim_state_snapshots(user_id);
