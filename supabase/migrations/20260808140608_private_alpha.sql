create schema if not exists private;

create table if not exists public.user_preferences (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  theme_mode text not null default 'system' check (theme_mode in ('system', 'light', 'dark')),
  font_choice text not null default 'nunito' check (font_choice in ('nunito', 'arial', 'system')),
  accent_choice text not null default 'emerald' check (accent_choice in ('emerald', 'cobalt', 'violet', 'amber')),
  haptics_enabled boolean not null default false,
  reduce_motion boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.private_planner_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sim_id uuid not null references public.sims(id) on delete cascade,
  kind text not null check (kind in ('task', 'routine', 'bill')),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  notes text null check (notes is null or char_length(notes) <= 1000),
  due_at timestamptz null,
  all_day boolean not null default false,
  recurrence text not null default 'none' check (recurrence in ('none', 'daily', 'weekly', 'monthly')),
  status text not null default 'open' check (status in ('open', 'completed', 'archived')),
  amount_minor bigint null check (amount_minor is null or amount_minor >= 0),
  currency text null check (currency is null or currency ~ '^[A-Z]{3}$'),
  completion_count integer not null default 0 check (completion_count >= 0),
  last_completed_at timestamptz null,
  last_completion_key text null check (last_completion_key is null or char_length(last_completion_key) between 1 and 200),
  source_surface text not null default 'WEB' check (source_surface in ('WEB', 'ANDROID_NATIVE', 'CHATGPT_MCP', 'SYSTEM')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint planner_recurrence_due check (recurrence = 'none' or due_at is not null),
  constraint planner_kind_requirements check (
    kind = 'task'
    or (kind = 'routine' and due_at is not null and recurrence <> 'none')
    or (kind = 'bill' and due_at is not null)
  ),
  constraint planner_money_pair check (
    (amount_minor is null and currency is null)
    or (amount_minor is not null and currency is not null)
  ),
  unique (user_id, last_completion_key)
);

create table if not exists private.planner_completion_keys (
  user_id uuid not null references auth.users(id) on delete cascade,
  planner_item_id uuid not null references public.private_planner_items(id) on delete cascade,
  idempotency_key text not null check (char_length(idempotency_key) between 1 and 200),
  created_at timestamptz not null default now(),
  primary key (user_id, idempotency_key)
);

revoke all on table private.planner_completion_keys from public, anon, authenticated;

create index if not exists private_planner_owner_status_due_idx
  on public.private_planner_items(user_id, status, due_at, created_at);
create index if not exists private_planner_sim_idx
  on public.private_planner_items(sim_id);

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
      new.source_surface := 'WEB';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.prepare_private_alpha_write() from public, anon, authenticated;

drop trigger if exists user_preferences_prepare_write on public.user_preferences;
create trigger user_preferences_prepare_write
before insert or update on public.user_preferences
for each row execute function public.prepare_private_alpha_write();

drop trigger if exists private_planner_prepare_write on public.private_planner_items;
create trigger private_planner_prepare_write
before insert or update on public.private_planner_items
for each row execute function public.prepare_private_alpha_write();

drop trigger if exists user_preferences_touch on public.user_preferences;
create trigger user_preferences_touch
before update on public.user_preferences
for each row execute function public.touch_updated_at();

drop trigger if exists private_planner_touch on public.private_planner_items;
create trigger private_planner_touch
before update on public.private_planner_items
for each row execute function public.touch_updated_at();

alter table public.user_preferences enable row level security;
alter table public.private_planner_items enable row level security;

create policy "preferences_owner_read"
on public.user_preferences for select to authenticated
using ((select auth.uid()) = user_id);
create policy "preferences_owner_insert"
on public.user_preferences for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "preferences_owner_update"
on public.user_preferences for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "planner_owner_read"
on public.private_planner_items for select to authenticated
using ((select auth.uid()) = user_id);
create policy "planner_owner_insert"
on public.private_planner_items for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and sim_id in (select id from public.sims where user_id = (select auth.uid()))
);
create policy "planner_owner_update"
on public.private_planner_items for update to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and sim_id in (select id from public.sims where user_id = (select auth.uid()))
);

revoke all on table public.user_preferences from anon, authenticated;
revoke all on table public.private_planner_items from anon, authenticated;
grant select, insert, update on table public.user_preferences to authenticated;
grant select on table public.private_planner_items to authenticated;
grant insert (kind, title, notes, due_at, all_day, recurrence, amount_minor, currency)
  on table public.private_planner_items to authenticated;
grant update (title, notes, due_at, all_day, recurrence, amount_minor, currency, status)
  on table public.private_planner_items to authenticated;
grant select, insert, update, delete on table public.user_preferences to service_role;
grant select, insert, update, delete on table public.private_planner_items to service_role;

create or replace function private.complete_private_planner_item_impl(
  p_item_id uuid,
  p_idempotency_key text
)
returns setof public.private_planner_items
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_item public.private_planner_items%rowtype;
  v_timezone text;
  v_local_due timestamp without time zone;
  v_local_now timestamp without time zone;
  v_step interval;
  v_existing_item_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication is required' using errcode = '42501';
  end if;
  if p_idempotency_key is null or char_length(btrim(p_idempotency_key)) not between 1 and 200 then
    raise exception 'A valid idempotency key is required' using errcode = '22023';
  end if;

  select * into v_item
  from public.private_planner_items
  where id = p_item_id and user_id = v_user_id
  for update;

  if not found then return; end if;
  if v_item.status = 'archived' then
    raise exception 'Archived planner items cannot be completed' using errcode = '22023';
  end if;

  insert into private.planner_completion_keys(user_id, planner_item_id, idempotency_key)
  values (v_user_id, v_item.id, btrim(p_idempotency_key))
  on conflict (user_id, idempotency_key) do nothing;
  if not found then
    select planner_item_id into v_existing_item_id
    from private.planner_completion_keys
    where user_id = v_user_id and idempotency_key = btrim(p_idempotency_key);
    if v_existing_item_id is distinct from v_item.id then
      raise exception 'Idempotency key was already used for another planner item' using errcode = '23505';
    end if;
    return next v_item;
    return;
  end if;
  if v_item.recurrence = 'none' and v_item.status = 'completed' then
    return next v_item;
    return;
  end if;

  if v_item.recurrence = 'none' then
    update public.private_planner_items
    set status = 'completed',
        completion_count = completion_count + 1,
        last_completed_at = transaction_timestamp(),
        last_completion_key = btrim(p_idempotency_key)
    where id = v_item.id and user_id = v_user_id
    returning * into v_item;
    return next v_item;
    return;
  end if;

  select coalesce(timezone, 'UTC') into v_timezone
  from public.profiles where user_id = v_user_id;
  v_timezone := coalesce(v_timezone, 'UTC');
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = v_timezone) then
    v_timezone := 'UTC';
  end if;
  v_local_due := v_item.due_at at time zone v_timezone;
  v_local_now := transaction_timestamp() at time zone v_timezone;
  v_step := case v_item.recurrence
    when 'daily' then interval '1 day'
    when 'weekly' then interval '1 week'
    when 'monthly' then interval '1 month'
  end;

  v_local_due := v_local_due + v_step;
  while v_local_due <= v_local_now loop
    v_local_due := v_local_due + v_step;
  end loop;

  update public.private_planner_items
  set status = 'open',
      due_at = v_local_due at time zone v_timezone,
      completion_count = completion_count + 1,
      last_completed_at = transaction_timestamp(),
      last_completion_key = btrim(p_idempotency_key)
  where id = v_item.id and user_id = v_user_id
  returning * into v_item;

  return next v_item;
end;
$$;

revoke all on function private.complete_private_planner_item_impl(uuid, text) from public, anon;
grant execute on function private.complete_private_planner_item_impl(uuid, text) to authenticated;
grant usage on schema private to authenticated;

create or replace function public.complete_private_planner_item(
  p_item_id uuid,
  p_idempotency_key text
)
returns setof public.private_planner_items
language sql
security invoker
set search_path = ''
as $$
  select * from private.complete_private_planner_item_impl(p_item_id, p_idempotency_key);
$$;

revoke all on function public.complete_private_planner_item(uuid, text) from public, anon;
grant execute on function public.complete_private_planner_item(uuid, text) to authenticated;
