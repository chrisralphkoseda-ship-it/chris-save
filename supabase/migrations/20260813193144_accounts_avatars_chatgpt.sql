alter table public.profiles
  add column if not exists description text null,
  add column if not exists onboarding_completed_at timestamptz null;

alter table public.profiles
  drop constraint if exists profiles_description_length,
  add constraint profiles_description_length
    check (description is null or char_length(description) <= 500);

create or replace function public.is_valid_avatar_config(p_config jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p_config) = 'object'
    and p_config->>'version' = '1'
    and p_config->>'skinTone' in ('porcelain', 'sun', 'amber', 'umber', 'ebony')
    and p_config->>'hairStyle' in ('wave', 'crop', 'curls', 'bob', 'buzz', 'bun')
    and p_config->>'hairColor' in ('espresso', 'chestnut', 'black', 'copper', 'gold')
    and p_config->>'faceShape' in ('oval', 'round', 'angular')
    and p_config->>'eyeColor' in ('brown', 'hazel', 'blue', 'green', 'grey')
    and p_config->>'browStyle' in ('soft', 'straight', 'arched')
    and p_config->>'expression' in ('smile', 'calm', 'bright')
    and p_config->>'topColor' in ('navy', 'emerald', 'violet', 'rust', 'slate')
    and p_config->>'background' in ('sky', 'mint', 'sunrise', 'lilac', 'ocean')
    and p_config->>'accent' in ('emerald', 'cobalt', 'violet', 'amber');
$$;

revoke all on function public.is_valid_avatar_config(jsonb) from public, anon, authenticated;
grant execute on function public.is_valid_avatar_config(jsonb) to service_role;

create table if not exists public.avatars (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  source_kind text not null default 'builder' check (source_kind in ('builder', 'portrait')),
  config_json jsonb not null default '{}'::jsonb,
  image_url text null check (image_url is null or char_length(image_url) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint avatars_source_payload check (
    (source_kind = 'builder' and public.is_valid_avatar_config(config_json))
    or (source_kind = 'portrait' and image_url is not null)
  )
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 160),
  position smallint not null check (position between 0 and 19),
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, position)
);

create index if not exists goals_owner_status_position_idx
  on public.goals(user_id, status, position);

drop trigger if exists avatars_touch on public.avatars;
create trigger avatars_touch before update on public.avatars
for each row execute function public.touch_updated_at();

drop trigger if exists goals_touch on public.goals;
create trigger goals_touch before update on public.goals
for each row execute function public.touch_updated_at();

alter table public.avatars enable row level security;
alter table public.goals enable row level security;

drop policy if exists "avatars_owner_read" on public.avatars;
create policy "avatars_owner_read" on public.avatars for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "goals_owner_read" on public.goals;
create policy "goals_owner_read" on public.goals for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "goals_owner_update" on public.goals;
create policy "goals_owner_update" on public.goals for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

revoke all on table public.avatars from anon, authenticated;
revoke all on table public.goals from anon, authenticated;
grant select on table public.avatars to authenticated;
grant select, update (title, position, status) on table public.goals to authenticated;
grant select, insert, update, delete on table public.avatars to service_role;
grant select, insert, update, delete on table public.goals to service_role;

create or replace function public.complete_account_onboarding(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_sim_id uuid;
  v_state_row public.sim_current_state%rowtype;
  v_display_name text := btrim(coalesce(p_payload->>'displayName', ''));
  v_career text := btrim(coalesce(p_payload->>'career', ''));
  v_description text := nullif(btrim(coalesce(p_payload->>'description', '')), '');
  v_life_stage text := coalesce(nullif(p_payload->>'lifeStage', ''), 'Young Adult');
  v_world text := btrim(coalesce(nullif(p_payload->>'currentWorld', ''), 'Willow Creek'));
  v_home text := nullif(btrim(coalesce(p_payload->>'homeLabel', '')), '');
  v_timezone text := coalesce(nullif(p_payload->>'timezone', ''), 'UTC');
  v_goals jsonb := p_payload->'goals';
  v_needs jsonb := p_payload->'needs';
  v_avatar jsonb := p_payload->'avatar';
  v_need text;
  v_now timestamptz := transaction_timestamp();
  v_next_state jsonb;
  v_commit jsonb;
  v_existing_completed timestamptz;
begin
  if v_user_id is null then
    raise exception 'Authentication is required' using errcode = '42501';
  end if;

  select onboarding_completed_at into v_existing_completed
  from public.profiles where user_id = v_user_id for update;
  if not found then
    raise exception 'Account profile was not bootstrapped' using errcode = 'P0002';
  end if;

  if v_existing_completed is not null then
    return jsonb_build_object(
      'completed', true,
      'alreadyCompleted', true,
      'stateVersion', (select state_version from public.sim_current_state where user_id = v_user_id)
    );
  end if;

  if char_length(v_display_name) not between 1 and 80 then
    raise exception 'Display name must contain 1 to 80 characters' using errcode = '22023';
  end if;
  if char_length(v_career) not between 1 and 120 then
    raise exception 'Career must contain 1 to 120 characters' using errcode = '22023';
  end if;
  if v_description is not null and char_length(v_description) > 500 then
    raise exception 'Description may contain at most 500 characters' using errcode = '22023';
  end if;
  if v_life_stage not in ('Infant', 'Toddler', 'Child', 'Teen', 'Young Adult', 'Adult', 'Elder') then
    raise exception 'Life stage is invalid' using errcode = '22023';
  end if;
  if char_length(v_world) not between 1 and 80 or (v_home is not null and char_length(v_home) > 120) then
    raise exception 'World or home label is invalid' using errcode = '22023';
  end if;
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = v_timezone) then
    v_timezone := 'UTC';
  end if;

  if jsonb_typeof(v_goals) <> 'array' or jsonb_array_length(v_goals) not between 1 and 5 then
    raise exception 'Provide between one and five goals' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(v_goals) as goal(value)
    where jsonb_typeof(value) <> 'string'
      or char_length(btrim(value #>> '{}')) not between 1 and 160
  ) then
    raise exception 'Every goal must contain 1 to 160 characters' using errcode = '22023';
  end if;

  if jsonb_typeof(v_needs) <> 'object'
    or not (v_needs ?& array['bladder', 'hunger', 'energy', 'fun', 'social', 'hygiene'])
    or exists (select 1 from jsonb_object_keys(v_needs) as key where key not in ('bladder', 'hunger', 'energy', 'fun', 'social', 'hygiene')) then
    raise exception 'All six canonical needs are required' using errcode = '22023';
  end if;
  foreach v_need in array array['bladder', 'hunger', 'energy', 'fun', 'social', 'hygiene'] loop
    if jsonb_typeof(v_needs->v_need) <> 'number'
      or (v_needs->>v_need)::numeric not between 0 and 100 then
      raise exception 'Need % must be between 0 and 100', v_need using errcode = '22023';
    end if;
  end loop;

  if not public.is_valid_avatar_config(v_avatar) then
    raise exception 'Avatar configuration is invalid' using errcode = '22023';
  end if;

  select cs.* into v_state_row
  from public.sims s
  join public.sim_current_state cs on cs.sim_id = s.id
  where s.user_id = v_user_id
  for update of cs;
  if not found then
    raise exception 'No canonical Sim is configured for this account' using errcode = 'P0002';
  end if;
  v_sim_id := v_state_row.sim_id;

  update public.profiles
  set display_name = v_display_name,
      timezone = v_timezone,
      description = v_description
  where user_id = v_user_id;

  update public.sims
  set name = v_display_name
  where user_id = v_user_id;

  insert into public.avatars(user_id, source_kind, config_json, image_url)
  values (v_user_id, 'builder', v_avatar, null)
  on conflict (user_id) do update
    set source_kind = excluded.source_kind,
        config_json = excluded.config_json,
        image_url = null;

  delete from public.goals where user_id = v_user_id;
  insert into public.goals(user_id, title, position)
  select v_user_id, btrim(value #>> '{}'), (ordinality - 1)::smallint
  from jsonb_array_elements(v_goals) with ordinality as goal(value, ordinality);

  v_next_state := v_state_row.state_json;
  v_next_state := jsonb_set(v_next_state, '{profile,name}', to_jsonb(v_display_name), true);
  v_next_state := jsonb_set(v_next_state, '{profile,lifeStage}', to_jsonb(v_life_stage), true);
  v_next_state := jsonb_set(v_next_state, '{profile,currentWorld}', to_jsonb(v_world), true);
  v_next_state := jsonb_set(v_next_state, '{profile,homeLabel}', coalesce(to_jsonb(v_home), 'null'::jsonb), true);
  v_next_state := jsonb_set(v_next_state, '{career}', jsonb_build_object(
    'canonicalTrack', null,
    'canonicalLevel', null,
    'displayTitle', v_career,
    'displayOrganisation', null,
    'performance', null,
    'idealMood', null
  ), true);
  v_next_state := jsonb_set(v_next_state, '{asOf}', to_jsonb(v_now), true);

  foreach v_need in array array['bladder', 'hunger', 'energy', 'fun', 'social', 'hygiene'] loop
    v_next_state := jsonb_set(v_next_state, array['needs', v_need], jsonb_build_object(
      'value', (v_needs->>v_need)::numeric,
      'confidence', 1,
      'lastUpdated', v_now
    ), true);
  end loop;

  v_commit := public.commit_sim_projection(
    v_user_id,
    v_sim_id,
    'account-onboarding:' || v_user_id::text,
    encode(digest(p_payload::text, 'sha256'), 'hex'),
    v_state_row.state_version,
    'WEB',
    'account_onboarded',
    v_now,
    v_state_row.ruleset_version,
    jsonb_build_object('goalCount', jsonb_array_length(v_goals), 'avatarVersion', 1),
    v_next_state,
    null
  );

  update public.profiles
  set onboarding_completed_at = v_now
  where user_id = v_user_id;

  return jsonb_build_object(
    'completed', true,
    'alreadyCompleted', false,
    'eventIds', v_commit->'eventIds',
    'stateVersion', v_commit->'stateVersion'
  );
end;
$$;

revoke all on function public.complete_account_onboarding(jsonb) from public, anon;
grant execute on function public.complete_account_onboarding(jsonb) to authenticated;

create or replace function public.update_account_avatar(p_config jsonb)
returns public.avatars
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_avatar public.avatars%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication is required' using errcode = '42501';
  end if;
  if not public.is_valid_avatar_config(p_config) then
    raise exception 'Avatar configuration is invalid' using errcode = '22023';
  end if;
  insert into public.avatars(user_id, source_kind, config_json, image_url)
  values (v_user_id, 'builder', p_config, null)
  on conflict (user_id) do update
    set source_kind = 'builder', config_json = excluded.config_json, image_url = null
  returning * into v_avatar;
  return v_avatar;
end;
$$;

revoke all on function public.update_account_avatar(jsonb) from public, anon;
grant execute on function public.update_account_avatar(jsonb) to authenticated;

insert into public.avatars(user_id, source_kind, config_json, image_url)
select user_id, 'portrait', '{}'::jsonb, '/assets/chris-sim-portrait.png'
from public.profiles
on conflict (user_id) do nothing;

update public.profiles
set onboarding_completed_at = coalesce(onboarding_completed_at, now())
where onboarding_completed_at is null;

