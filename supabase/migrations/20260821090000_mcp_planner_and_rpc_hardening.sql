-- Additive hardening for the private planner and public RPC gateways.
-- This migration deliberately preserves the legacy one-save constraint and all
-- existing event/state history.

create index if not exists planner_completion_keys_item_idx
  on private.planner_completion_keys(planner_item_id);

-- Public PostgREST wrappers do not need definer privileges. Their private
-- implementations already authenticate with auth.uid(), pin search_path, and
-- own the narrowly scoped privileged work. Keeping only invoker wrappers in the
-- exposed schema removes an unnecessary privilege boundary.
grant usage on schema private to authenticated;
grant execute on function private.complete_account_onboarding_v2(jsonb) to authenticated;
grant execute on function private.save_avatar_revision_internal(jsonb,jsonb,jsonb,text,bigint,bigint,text,text,text,bigint) to authenticated;
grant execute on function private.restore_avatar_revision_internal(bigint,bigint,bigint,text,text) to authenticated;

alter function public.complete_account_onboarding(jsonb) security invoker;
alter function public.save_avatar_revision(jsonb,jsonb,jsonb,text,bigint,bigint,text,text) security invoker;
alter function public.restore_avatar_revision(bigint,bigint,bigint,text) security invoker;

create table if not exists private.planner_write_receipts (
  user_id uuid not null references auth.users(id) on delete cascade,
  idempotency_key text not null check (char_length(idempotency_key) between 8 and 200),
  operation text not null check (operation in ('create', 'complete')),
  planner_item_id uuid null references public.private_planner_items(id) on delete cascade,
  request_json jsonb not null,
  response_json jsonb null,
  source_surface text not null check (source_surface in ('WEB', 'ANDROID_NATIVE', 'CHATGPT_MCP', 'SYSTEM')),
  created_at timestamptz not null default transaction_timestamp(),
  primary key (user_id, idempotency_key)
);

revoke all on table private.planner_write_receipts from public, anon, authenticated;
grant select, insert, update, delete on table private.planner_write_receipts to service_role;

create index if not exists planner_write_receipts_item_idx
  on private.planner_write_receipts(planner_item_id)
  where planner_item_id is not null;

create or replace function private.request_source_surface()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select case
    when nullif(coalesce(auth.jwt()->>'client_id', ''), '') is not null then 'CHATGPT_MCP'
    else 'WEB'
  end;
$$;

revoke all on function private.request_source_surface() from public, anon, authenticated;

-- Preserve ownership and immutable completion fields while deriving MCP
-- provenance from the verified JWT rather than any request body.
create or replace function public.prepare_private_alpha_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is not null then
    if tg_op = 'UPDATE' then
      new.user_id := old.user_id;
      if tg_table_name = 'private_planner_items' then
        new.sim_id := old.sim_id;
        new.source_surface := old.source_surface;
        new.kind := old.kind;
        if current_user = 'authenticated' then
          if old.status = 'archived' then
            raise exception 'Archived planner items are immutable' using errcode = '22023';
          end if;
          if new.completion_count is distinct from old.completion_count
            or new.last_completed_at is distinct from old.last_completed_at
            or new.last_completion_key is distinct from old.last_completion_key
            or (
              new.status is distinct from old.status
              and not (old.status = 'open' and new.status = 'archived')
            ) then
            raise exception 'Direct writes cannot change planner completion state' using errcode = '22023';
          end if;
        end if;
      end if;
    else
      new.user_id := v_user_id;
    end if;
    if tg_op = 'INSERT' and tg_table_name = 'private_planner_items' then
      select id into new.sim_id from public.sims where user_id = v_user_id;
      if new.sim_id is null then
        raise exception 'No canonical Sim is configured for the authenticated owner' using errcode = 'P0002';
      end if;
      new.source_surface := case
        when nullif(coalesce(auth.jwt()->>'client_id', ''), '') is not null then 'CHATGPT_MCP'
        else 'WEB'
      end;
    end if;
  end if;
  return new;
end;
$$;

create or replace function private.create_private_planner_item_impl(
  p_payload jsonb,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_source_surface text := private.request_source_surface();
  v_request jsonb;
  v_existing private.planner_write_receipts%rowtype;
  v_item public.private_planner_items%rowtype;
  v_response jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication is required' using errcode = '42501';
  end if;
  if p_idempotency_key is null or char_length(btrim(p_idempotency_key)) not between 8 and 200 then
    raise exception 'A valid idempotency key is required' using errcode = '22023';
  end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
    raise exception 'A planner item object is required' using errcode = '22023';
  end if;
  if (p_payload - array['kind','title','notes','due_at','all_day','recurrence','amount_minor','currency']) <> '{}'::jsonb then
    raise exception 'Planner item contains unsupported fields' using errcode = '22023';
  end if;

  v_request := jsonb_build_object('payload', p_payload);
  insert into private.planner_write_receipts(
    user_id, idempotency_key, operation, request_json, source_surface
  ) values (
    v_user_id, btrim(p_idempotency_key), 'create', v_request, v_source_surface
  ) on conflict (user_id, idempotency_key) do nothing;

  if not found then
    select * into v_existing from private.planner_write_receipts
    where user_id = v_user_id and idempotency_key = btrim(p_idempotency_key);
    if v_existing.operation <> 'create' or v_existing.request_json <> v_request then
      raise exception 'Idempotency key was already used for a different planner write' using errcode = '23505';
    end if;
    if v_existing.response_json is null then
      raise exception 'A matching planner write is still in progress' using errcode = '40001';
    end if;
    return jsonb_set(v_existing.response_json, '{idempotentReplay}', 'true'::jsonb, true);
  end if;

  insert into public.private_planner_items(
    kind, title, notes, due_at, all_day, recurrence, amount_minor, currency
  ) values (
    p_payload->>'kind',
    btrim(coalesce(p_payload->>'title', '')),
    nullif(btrim(coalesce(p_payload->>'notes', '')), ''),
    case when p_payload->'due_at' is null or p_payload->'due_at' = 'null'::jsonb
      then null else (p_payload->>'due_at')::timestamptz end,
    coalesce((p_payload->>'all_day')::boolean, false),
    coalesce(p_payload->>'recurrence', 'none'),
    case when p_payload->'amount_minor' is null or p_payload->'amount_minor' = 'null'::jsonb
      then null else (p_payload->>'amount_minor')::bigint end,
    case when p_payload->'currency' is null or p_payload->'currency' = 'null'::jsonb
      then null else upper(p_payload->>'currency') end
  ) returning * into v_item;

  v_response := jsonb_build_object(
    'item', to_jsonb(v_item) - array['user_id','sim_id','last_completion_key','source_surface'],
    'receipt', jsonb_build_object(
      'operation', 'create',
      'idempotencyKey', btrim(p_idempotency_key),
      'sourceSurface', v_source_surface,
      'plannerItemId', v_item.id,
      'recordedAt', transaction_timestamp()
    ),
    'idempotentReplay', false
  );
  update private.planner_write_receipts
  set planner_item_id = v_item.id, response_json = v_response
  where user_id = v_user_id and idempotency_key = btrim(p_idempotency_key);
  return v_response;
end;
$$;

revoke all on function private.create_private_planner_item_impl(jsonb,text) from public, anon, authenticated, service_role;
grant execute on function private.create_private_planner_item_impl(jsonb,text) to authenticated;

create or replace function public.create_private_planner_item(
  p_payload jsonb,
  p_idempotency_key text
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.create_private_planner_item_impl(p_payload, p_idempotency_key);
$$;

revoke all on function public.create_private_planner_item(jsonb,text) from public, anon, service_role;
grant execute on function public.create_private_planner_item(jsonb,text) to authenticated;

create or replace function private.complete_private_planner_item_v2_impl(
  p_item_id uuid,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_source_surface text := private.request_source_surface();
  v_request jsonb := jsonb_build_object('plannerItemId', p_item_id);
  v_existing private.planner_write_receipts%rowtype;
  v_item public.private_planner_items%rowtype;
  v_response jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication is required' using errcode = '42501';
  end if;
  if p_idempotency_key is null or char_length(btrim(p_idempotency_key)) not between 8 and 200 then
    raise exception 'A valid idempotency key is required' using errcode = '22023';
  end if;

  insert into private.planner_write_receipts(
    user_id, idempotency_key, operation, planner_item_id, request_json, source_surface
  ) values (
    v_user_id, btrim(p_idempotency_key), 'complete', p_item_id, v_request, v_source_surface
  ) on conflict (user_id, idempotency_key) do nothing;

  if not found then
    select * into v_existing from private.planner_write_receipts
    where user_id = v_user_id and idempotency_key = btrim(p_idempotency_key);
    if v_existing.operation <> 'complete' or v_existing.request_json <> v_request then
      raise exception 'Idempotency key was already used for a different planner write' using errcode = '23505';
    end if;
    if v_existing.response_json is null then
      raise exception 'A matching planner write is still in progress' using errcode = '40001';
    end if;
    return jsonb_set(v_existing.response_json, '{idempotentReplay}', 'true'::jsonb, true);
  end if;

  select * into v_item
  from private.complete_private_planner_item_impl(p_item_id, btrim(p_idempotency_key));
  if not found then
    raise exception 'Planner item not found' using errcode = 'P0002';
  end if;

  v_response := jsonb_build_object(
    'item', to_jsonb(v_item) - array['user_id','sim_id','last_completion_key','source_surface'],
    'receipt', jsonb_build_object(
      'operation', 'complete',
      'idempotencyKey', btrim(p_idempotency_key),
      'sourceSurface', v_source_surface,
      'plannerItemId', v_item.id,
      'recordedAt', transaction_timestamp()
    ),
    'idempotentReplay', false
  );
  update private.planner_write_receipts
  set response_json = v_response
  where user_id = v_user_id and idempotency_key = btrim(p_idempotency_key);
  return v_response;
end;
$$;

revoke all on function private.complete_private_planner_item_v2_impl(uuid,text) from public, anon, authenticated, service_role;
grant execute on function private.complete_private_planner_item_v2_impl(uuid,text) to authenticated;

create or replace function public.complete_private_planner_item_v2(
  p_item_id uuid,
  p_idempotency_key text
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.complete_private_planner_item_v2_impl(p_item_id, p_idempotency_key);
$$;

revoke all on function public.complete_private_planner_item_v2(uuid,text) from public, anon, service_role;
grant execute on function public.complete_private_planner_item_v2(uuid,text) to authenticated;

-- Self-service deletion is intentionally narrow and requires a recently issued
-- authenticated token plus an exact destructive confirmation. Cascades from
-- auth.users remove the owner's application records under existing foreign keys.
create or replace function private.delete_own_account_impl(p_confirmation text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_issued_at bigint := nullif(coalesce(auth.jwt()->>'iat', ''), '')::bigint;
  v_now bigint := extract(epoch from transaction_timestamp())::bigint;
begin
  if v_user_id is null then
    raise exception 'Authentication is required' using errcode = '42501';
  end if;
  if p_confirmation is distinct from 'DELETE MY CHRIS SAVE' then
    raise exception 'Exact deletion confirmation is required' using errcode = '22023';
  end if;
  if v_issued_at is null or v_issued_at > v_now + 60 or v_now - v_issued_at > 600 then
    raise exception 'Sign in again before deleting your account' using errcode = '42501';
  end if;

  delete from auth.users where id = v_user_id;
  if not found then
    raise exception 'Authenticated account not found' using errcode = 'P0002';
  end if;
  return jsonb_build_object('deleted', true, 'deletedAt', transaction_timestamp());
end;
$$;

revoke all on function private.delete_own_account_impl(text) from public, anon, authenticated, service_role;
grant execute on function private.delete_own_account_impl(text) to authenticated;

create or replace function public.delete_own_account(p_confirmation text)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.delete_own_account_impl(p_confirmation);
$$;

revoke all on function public.delete_own_account(text) from public, anon, service_role;
grant execute on function public.delete_own_account(text) to authenticated;
