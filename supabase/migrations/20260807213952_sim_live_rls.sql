alter table public.profiles enable row level security;
alter table public.sims enable row level security;
alter table public.life_events enable row level security;
alter table public.sim_current_state enable row level security;
alter table public.sim_state_snapshots enable row level security;
alter table public.relationships enable row level security;
alter table public.idempotency_keys enable row level security;

create policy "profiles_owner_read" on public.profiles for select to authenticated using (auth.uid() = user_id);
create policy "sims_owner_read" on public.sims for select to authenticated using (auth.uid() = user_id);
create policy "events_owner_read" on public.life_events for select to authenticated using (auth.uid() = user_id);
create policy "current_state_owner_read" on public.sim_current_state for select to authenticated using (auth.uid() = user_id);
create policy "snapshots_owner_read" on public.sim_state_snapshots for select to authenticated using (auth.uid() = user_id);
create policy "relationships_owner_read" on public.relationships for select to authenticated using (auth.uid() = user_id);
create policy "idempotency_owner_read" on public.idempotency_keys for select to authenticated using (auth.uid() = user_id);

revoke insert, update, delete on public.sim_current_state from anon, authenticated;
revoke insert, update, delete on public.life_events from anon, authenticated;
revoke insert, update, delete on public.sim_state_snapshots from anon, authenticated;
revoke insert, update, delete on public.relationships from anon, authenticated;
revoke insert, update, delete on public.idempotency_keys from anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'sim_current_state'
  ) then
    alter publication supabase_realtime add table public.sim_current_state;
  end if;
end $$;
