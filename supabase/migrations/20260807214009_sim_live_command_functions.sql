create or replace function public.commit_sim_projection(
  p_user_id uuid,
  p_sim_id uuid,
  p_idempotency_key text,
  p_command_hash text,
  p_observed_state_version bigint,
  p_source_surface text,
  p_event_kind text,
  p_occurred_at timestamptz,
  p_ruleset_version text,
  p_event_payload jsonb,
  p_next_state jsonb,
  p_supersedes_event_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current public.sim_current_state%rowtype;
  v_existing public.idempotency_keys%rowtype;
  v_new_version bigint;
  v_event_id uuid;
  v_state jsonb;
  v_response jsonb;
begin
  if p_source_surface not in ('CHATGPT_MCP','ANDROID_NATIVE','WEB','SYSTEM') then
    raise exception 'invalid source surface' using errcode = '22023';
  end if;

  select * into v_existing
  from public.idempotency_keys
  where user_id = p_user_id and idempotency_key = p_idempotency_key;

  if found then
    if v_existing.command_hash <> p_command_hash then
      raise exception 'idempotency key reused for a different command' using errcode = '23505';
    end if;
    if v_existing.response_json is null then
      raise exception 'matching command is still in progress' using errcode = '40001';
    end if;
    return v_existing.response_json;
  end if;

  insert into public.idempotency_keys(user_id, idempotency_key, command_hash)
  values (p_user_id, p_idempotency_key, p_command_hash);

  select * into v_current
  from public.sim_current_state
  where sim_id = p_sim_id and user_id = p_user_id
  for update;

  if not found then
    raise exception 'current Sim state not found' using errcode = 'P0002';
  end if;

  if p_observed_state_version is not null and p_observed_state_version <> v_current.state_version then
    raise exception 'state version conflict: observed %, current %', p_observed_state_version, v_current.state_version
      using errcode = '40001';
  end if;

  v_new_version := v_current.state_version + 1;
  v_state := jsonb_set(
    jsonb_set(
      jsonb_set(
        jsonb_set(p_next_state, '{stateVersion}', to_jsonb(v_new_version), true),
        '{simId}', to_jsonb(p_sim_id::text), true
      ),
      '{userId}', to_jsonb(p_user_id::text), true
    ),
    '{rulesetVersion}', to_jsonb(p_ruleset_version), true
  );

  insert into public.life_events(
    user_id, sim_id, event_kind, source_surface, idempotency_key, occurred_at,
    ruleset_version, resulting_state_version, payload_json, supersedes_event_id
  ) values (
    p_user_id, p_sim_id, p_event_kind, p_source_surface, p_idempotency_key, p_occurred_at,
    p_ruleset_version, v_new_version, coalesce(p_event_payload, '{}'::jsonb), p_supersedes_event_id
  ) returning id into v_event_id;

  insert into public.sim_state_snapshots(user_id, sim_id, state_version, as_of, ruleset_version, state_json)
  values (p_user_id, p_sim_id, v_new_version, p_occurred_at, p_ruleset_version, v_state);

  update public.sim_current_state
  set state_version = v_new_version,
      ruleset_version = p_ruleset_version,
      state_json = v_state,
      updated_at = now()
  where sim_id = p_sim_id and user_id = p_user_id;

  v_response := jsonb_build_object(
    'accepted', true,
    'eventIds', jsonb_build_array(v_event_id),
    'stateVersion', v_new_version,
    'state', v_state
  );

  update public.idempotency_keys
  set response_json = v_response, completed_at = now()
  where user_id = p_user_id and idempotency_key = p_idempotency_key;

  return v_response;
exception when others then
  delete from public.idempotency_keys
  where user_id = p_user_id and idempotency_key = p_idempotency_key and response_json is null;
  raise;
end;
$$;

revoke all on function public.commit_sim_projection(uuid,uuid,text,text,bigint,text,text,timestamptz,text,jsonb,jsonb,uuid) from public, anon, authenticated;
grant execute on function public.commit_sim_projection(uuid,uuid,text,text,bigint,text,text,timestamptz,text,jsonb,jsonb,uuid) to service_role;
