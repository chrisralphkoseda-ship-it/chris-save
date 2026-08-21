create or replace function public.bootstrap_sim_live_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sim_id uuid := gen_random_uuid();
  v_display_name text := coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), nullif(split_part(coalesce(new.email, ''), '@', 1), ''), 'Player');
  v_sim_name text := coalesce(nullif(new.raw_user_meta_data->>'sim_name', ''), v_display_name, 'Sim');
  v_now timestamptz := now();
  v_state jsonb;
begin
  insert into public.profiles(user_id, display_name, timezone)
  values (new.id, v_display_name, coalesce(nullif(new.raw_user_meta_data->>'timezone', ''), 'UTC'))
  on conflict (user_id) do nothing;

  insert into public.sims(id, user_id, name, ruleset_version)
  values (v_sim_id, new.id, v_sim_name, '2026.1.0')
  on conflict (user_id) do nothing;

  select id into v_sim_id from public.sims where user_id = new.id;

  v_state := jsonb_build_object(
    'simId', v_sim_id::text,
    'userId', new.id::text,
    'rulesetVersion', '2026.1.0',
    'stateVersion', 0,
    'asOf', v_now,
    'profile', jsonb_build_object(
      'name', v_sim_name,
      'lifeStage', 'Young Adult',
      'currentWorld', 'Willow Creek',
      'homeLabel', null,
      'traits', '[]'::jsonb,
      'householdFunds', 0
    ),
    'dominantEmotion', 'Fine',
    'needs', jsonb_build_object(
      'bladder', jsonb_build_object('value', 50, 'confidence', 0, 'lastUpdated', v_now),
      'hunger', jsonb_build_object('value', 50, 'confidence', 0, 'lastUpdated', v_now),
      'energy', jsonb_build_object('value', 50, 'confidence', 0, 'lastUpdated', v_now),
      'fun', jsonb_build_object('value', 50, 'confidence', 0, 'lastUpdated', v_now),
      'social', jsonb_build_object('value', 50, 'confidence', 0, 'lastUpdated', v_now),
      'hygiene', jsonb_build_object('value', 50, 'confidence', 0, 'lastUpdated', v_now)
    ),
    'activeMoodlets', '[]'::jsonb,
    'skills', '{}'::jsonb,
    'career', null,
    'aspiration', null,
    'relationships', '[]'::jsonb,
    'milestones', '[]'::jsonb
  );

  insert into public.sim_current_state(sim_id, user_id, state_version, ruleset_version, state_json, updated_at)
  values (v_sim_id, new.id, 0, '2026.1.0', v_state, v_now)
  on conflict (sim_id) do nothing;

  insert into public.sim_state_snapshots(user_id, sim_id, state_version, as_of, ruleset_version, state_json)
  values (new.id, v_sim_id, 0, v_now, '2026.1.0', v_state)
  on conflict (sim_id, state_version) do nothing;

  return new;
end;
$$;

revoke execute on function public.bootstrap_sim_live_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_bootstrap_sim_live on auth.users;
create trigger on_auth_user_created_bootstrap_sim_live
after insert on auth.users
for each row execute function public.bootstrap_sim_live_user();
