create or replace function public.avatar_default_outfits_v2()
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_array(
    jsonb_build_object(
      'key', 'everyday-scholar', 'name', 'Everyday Scholar',
      'clothing', public.avatar_default_config_v2()->'clothing'
    ),
    jsonb_build_object(
      'key', 'smart-teacher', 'name', 'Smart Teacher',
      'clothing', (public.avatar_default_config_v2()->'clothing') || jsonb_build_object(
        'style', 'smart', 'top', 'button-down', 'topColor', 'white', 'bottom', 'slate-trousers',
        'bottomColor', 'slate', 'shoes', 'loafers', 'shoeColor', 'brown', 'outerwear', 'blazer',
        'palette', 'cobalt-sand'
      )
    ),
    jsonb_build_object(
      'key', 'gym-session', 'name', 'Gym Session',
      'clothing', (public.avatar_default_config_v2()->'clothing') || jsonb_build_object(
        'style', 'athletic', 'top', 'tank', 'topColor', 'navy', 'bottom', 'shorts',
        'bottomColor', 'black', 'shoes', 'runners', 'shoeColor', 'white', 'outerwear', 'none',
        'accessory', 'none', 'palette', 'monochrome'
      )
    ),
    jsonb_build_object(
      'key', 'formal-faculty', 'name', 'Formal Faculty',
      'clothing', (public.avatar_default_config_v2()->'clothing') || jsonb_build_object(
        'style', 'formal', 'top', 'button-down', 'topColor', 'white', 'bottom', 'slate-trousers',
        'bottomColor', 'black', 'shoes', 'loafers', 'shoeColor', 'black', 'outerwear', 'blazer',
        'accessory', 'watch', 'palette', 'monochrome'
      )
    )
  );
$$;

revoke all on function public.avatar_default_outfits_v2() from public, anon, authenticated;
grant execute on function public.avatar_default_outfits_v2() to service_role;

-- Existing private-alpha profiles predate structured names. Preserve the known
-- display name as a useful, reversible starting point without inventing a surname.
update public.profiles
set given_name = case when btrim(given_name) = '' then display_name else given_name end,
    nickname = case when btrim(nickname) = '' then display_name else nickname end
where btrim(given_name) = '' or btrim(nickname) = '';

create or replace function private.complete_account_onboarding_v2(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_result jsonb;
  v_revision bigint;
  v_display_name text := btrim(coalesce(p_payload->>'displayName', ''));
begin
  if v_user_id is null then raise exception 'Authentication is required' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_payload->>'title', ''))) > 40
    or char_length(btrim(coalesce(p_payload->>'givenName', v_display_name))) > 80
    or char_length(btrim(coalesce(p_payload->>'middleName', ''))) > 120
    or char_length(btrim(coalesce(p_payload->>'familyName', ''))) > 80
    or char_length(btrim(coalesce(p_payload->>'nickname', v_display_name))) > 80
    or char_length(btrim(coalesce(p_payload->>'pronouns', ''))) > 40 then
    raise exception 'Structured identity data exceeds its allowed length' using errcode = '22023';
  end if;

  v_result := private.complete_account_onboarding_internal_v1(p_payload);

  -- The legacy onboarding function is deliberately idempotent. A replay must not
  -- become an unversioned profile-edit back door now that Avatar Studio owns edits.
  if coalesce((v_result->>'alreadyCompleted')::boolean, false) then
    v_revision := private.ensure_avatar_revision(v_user_id);
    return v_result || jsonb_build_object('avatarRevision', v_revision);
  end if;

  update public.profiles set
    honorific_title = btrim(coalesce(p_payload->>'title', '')),
    given_name = btrim(coalesce(p_payload->>'givenName', v_display_name)),
    middle_name = btrim(coalesce(p_payload->>'middleName', '')),
    family_name = btrim(coalesce(p_payload->>'familyName', '')),
    nickname = btrim(coalesce(p_payload->>'nickname', v_display_name)),
    pronouns = btrim(coalesce(p_payload->>'pronouns', ''))
  where user_id = v_user_id;

  if jsonb_array_length(coalesce(v_result->'eventIds', '[]'::jsonb)) > 0 then
    update public.life_events
    set payload_json = jsonb_set(payload_json, '{avatarVersion}', '2'::jsonb, true)
    where user_id = v_user_id and id = (v_result->'eventIds'->>0)::uuid;
  end if;

  v_revision := private.ensure_avatar_revision(v_user_id);
  return v_result || jsonb_build_object('avatarRevision', v_revision);
end;
$$;

create or replace function public.complete_account_onboarding(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then raise exception 'Authentication is required' using errcode = '42501'; end if;
  return private.complete_account_onboarding_v2(p_payload);
end;
$$;

drop function if exists public.save_avatar_revision(jsonb,jsonb,jsonb,text,bigint,bigint,text,text,text);
create or replace function public.save_avatar_revision(
  p_config jsonb,
  p_profile jsonb,
  p_saved_outfits jsonb,
  p_active_outfit_key text,
  p_expected_revision bigint,
  p_observed_state_version bigint,
  p_idempotency_key text,
  p_change_summary text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_source_surface text := case
    when nullif(coalesce(auth.jwt()->>'client_id', ''), '') is not null then 'CHATGPT_MCP'
    else 'WEB'
  end;
  v_was_completed boolean;
  v_result jsonb;
begin
  if v_user_id is null then raise exception 'Authentication is required' using errcode = '42501'; end if;
  select exists (
    select 1 from public.idempotency_keys
    where user_id = v_user_id and idempotency_key = p_idempotency_key and response_json is not null
  ) into v_was_completed;
  v_result := private.save_avatar_revision_internal(
    p_config, p_profile, p_saved_outfits, p_active_outfit_key, p_expected_revision,
    p_observed_state_version, p_idempotency_key, v_source_surface, p_change_summary, null
  );
  return case when v_was_completed
    then jsonb_set(v_result, '{idempotentReplay}', 'true'::jsonb, true)
    else v_result
  end;
end;
$$;

drop function if exists public.restore_avatar_revision(bigint,bigint,bigint,text,text);
create or replace function public.restore_avatar_revision(
  p_target_revision bigint,
  p_expected_revision bigint,
  p_observed_state_version bigint,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_source_surface text := case
    when nullif(coalesce(auth.jwt()->>'client_id', ''), '') is not null then 'CHATGPT_MCP'
    else 'WEB'
  end;
  v_was_completed boolean;
  v_result jsonb;
begin
  if v_user_id is null then raise exception 'Authentication is required' using errcode = '42501'; end if;
  select exists (
    select 1 from public.idempotency_keys
    where user_id = v_user_id and idempotency_key = p_idempotency_key and response_json is not null
  ) into v_was_completed;
  v_result := private.restore_avatar_revision_internal(
    p_target_revision, p_expected_revision, p_observed_state_version, p_idempotency_key, v_source_surface
  );
  return case when v_was_completed
    then jsonb_set(v_result, '{idempotentReplay}', 'true'::jsonb, true)
    else v_result
  end;
end;
$$;

revoke all on function private.complete_account_onboarding_v2(jsonb) from public, anon, authenticated, service_role;
revoke all on function private.save_avatar_revision_internal(jsonb,jsonb,jsonb,text,bigint,bigint,text,text,text,bigint) from public, anon, authenticated, service_role;
revoke all on function private.restore_avatar_revision_internal(bigint,bigint,bigint,text,text) from public, anon, authenticated, service_role;

revoke all on function public.complete_account_onboarding(jsonb) from public, anon, service_role;
revoke all on function public.save_avatar_revision(jsonb,jsonb,jsonb,text,bigint,bigint,text,text) from public, anon, service_role;
revoke all on function public.restore_avatar_revision(bigint,bigint,bigint,text) from public, anon, service_role;
grant execute on function public.complete_account_onboarding(jsonb) to authenticated;
grant execute on function public.save_avatar_revision(jsonb,jsonb,jsonb,text,bigint,bigint,text,text) to authenticated;
grant execute on function public.restore_avatar_revision(bigint,bigint,bigint,text) to authenticated;

insert into public.avatar_assets(
  user_id, revision_id, asset_kind, lifecycle_status, app_url, prompt_manifest, approved_at, activated_at
)
select
  a.user_id,
  r.id,
  'full_body',
  'active',
  '/assets/chris-sim-full-body.webp',
  jsonb_build_object('kind', 'approved-canonical-render', 'source', 'Chris Save Avatar Studio'),
  now(),
  now()
from public.avatars a
join public.avatar_revisions r on r.user_id = a.user_id and r.revision = a.current_revision
where a.source_kind = 'portrait'
  and a.image_url = '/assets/chris-sim-portrait.jpg'
  and not exists (
    select 1 from public.avatar_assets existing
    where existing.user_id = a.user_id
      and existing.asset_kind = 'full_body'
      and existing.app_url = '/assets/chris-sim-full-body.webp'
      and existing.lifecycle_status = 'active'
  );

update public.avatars a
set full_body_asset_id = (
  select candidate.id from public.avatar_assets candidate
  where candidate.user_id = a.user_id
    and candidate.asset_kind = 'full_body'
    and candidate.app_url = '/assets/chris-sim-full-body.webp'
    and candidate.lifecycle_status = 'active'
  order by candidate.created_at desc
  limit 1
)
where a.source_kind = 'portrait'
  and a.image_url = '/assets/chris-sim-portrait.jpg'
  and exists (
    select 1 from public.avatar_assets candidate
    where candidate.user_id = a.user_id
      and candidate.asset_kind = 'full_body'
      and candidate.app_url = '/assets/chris-sim-full-body.webp'
      and candidate.lifecycle_status = 'active'
  );

notify pgrst, 'reload schema';

