create schema if not exists private;

create or replace function public.avatar_default_config_v2()
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'version', 2,
    'identity', jsonb_build_object('presentation', 'masculine', 'apparentAge', 'young-adult'),
    'body', jsonb_build_object(
      'frame', 'athletic', 'height', 'average', 'build', 'toned', 'shoulders', 'balanced',
      'skinTone', 'amber', 'skinUndertone', 'warm'
    ),
    'face', jsonb_build_object(
      'shape', 'angular', 'jaw', 'defined', 'cheekbones', 'high', 'eyeShape', 'almond',
      'eyeColor', 'brown', 'browStyle', 'bold', 'noseShape', 'straight', 'mouthShape', 'defined',
      'expression', 'smile', 'facialHair', 'none', 'skinDetail', 'clear', 'glasses', 'none'
    ),
    'hair', jsonb_build_object('style', 'wave', 'texture', 'wavy', 'color', 'espresso'),
    'clothing', jsonb_build_object(
      'style', 'casual', 'top', 'fitted-tee', 'topColor', 'navy', 'bottom', 'tapered-chinos',
      'bottomColor', 'taupe', 'shoes', 'low-trainers', 'shoeColor', 'white', 'outerwear', 'none',
      'accessory', 'watch', 'palette', 'navy-sage'
    ),
    'presentation', jsonb_build_object('pose', 'neutral', 'background', 'sky', 'lighting', 'soft', 'accent', 'emerald')
  );
$$;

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
    )
  );
$$;

revoke all on function public.avatar_default_config_v2() from public, anon, authenticated;
revoke all on function public.avatar_default_outfits_v2() from public, anon, authenticated;
grant execute on function public.avatar_default_config_v2() to service_role;
grant execute on function public.avatar_default_outfits_v2() to service_role;

alter table public.avatars drop constraint if exists avatars_source_payload;

update public.avatars
set config_json = case
  when config_json->>'version' = '2' then config_json
  else jsonb_set(
    jsonb_set(
      jsonb_set(
        jsonb_set(
          jsonb_set(
            jsonb_set(
              jsonb_set(
                jsonb_set(
                  jsonb_set(
                    jsonb_set(
                      public.avatar_default_config_v2(),
                      '{body,skinTone}',
                      to_jsonb(case when config_json->>'skinTone' in ('porcelain','sun','amber','umber','ebony') then config_json->>'skinTone' else 'amber' end),
                      true
                    ),
                    '{hair,style}',
                    to_jsonb(case when config_json->>'hairStyle' in ('wave','crop','curls','bob','buzz','bun') then config_json->>'hairStyle' else 'wave' end),
                    true
                  ),
                  '{hair,color}',
                  to_jsonb(case when config_json->>'hairColor' in ('espresso','chestnut','black','copper','gold') then config_json->>'hairColor' else 'espresso' end),
                  true
                ),
                '{face,shape}',
                to_jsonb(case when config_json->>'faceShape' in ('oval','round','angular') then config_json->>'faceShape' else 'angular' end),
                true
              ),
              '{face,eyeColor}',
              to_jsonb(case when config_json->>'eyeColor' in ('brown','hazel','blue','green','grey') then config_json->>'eyeColor' else 'brown' end),
              true
            ),
            '{face,browStyle}',
            to_jsonb(case when config_json->>'browStyle' in ('soft','straight','arched') then config_json->>'browStyle' else 'bold' end),
            true
          ),
          '{face,expression}',
          to_jsonb(case when config_json->>'expression' in ('smile','calm','bright') then config_json->>'expression' else 'smile' end),
          true
        ),
        '{clothing,topColor}',
        to_jsonb(case config_json->>'topColor' when 'emerald' then 'forest' when 'violet' then 'cobalt' when 'rust' then 'burgundy' when 'slate' then 'slate' else 'navy' end),
        true
      ),
      '{presentation,background}',
      to_jsonb(case when config_json->>'background' in ('sky','mint','sunrise','lilac','ocean') then config_json->>'background' else 'sky' end),
      true
    ),
    '{presentation,accent}',
    to_jsonb(case when config_json->>'accent' in ('emerald','cobalt','violet','amber') then config_json->>'accent' else 'emerald' end),
    true
  )
end;

create or replace function public.is_valid_avatar_clothing(p_clothing jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p_clothing) = 'object'
    and not exists (
      select 1 from jsonb_object_keys(p_clothing) as key
      where key not in ('style','top','topColor','bottom','bottomColor','shoes','shoeColor','outerwear','accessory','palette')
    )
    and p_clothing->>'style' in ('casual','smart','athletic','formal','creative')
    and p_clothing->>'top' in ('fitted-tee','button-down','henley','sweater','tank','blazer','hoodie')
    and p_clothing->>'topColor' in ('navy','forest','sage','white','slate','sand','burgundy','cobalt')
    and p_clothing->>'bottom' in ('tapered-chinos','jeans','slate-trousers','shorts','joggers','pleated-skirt')
    and p_clothing->>'bottomColor' in ('taupe','denim','slate','black','sage','sand')
    and p_clothing->>'shoes' in ('low-trainers','court-trainers','loafers','boots','runners','flats')
    and p_clothing->>'shoeColor' in ('white','navy','brown','black','forest')
    and p_clothing->>'outerwear' in ('none','blazer','bomber','cardigan','coat')
    and p_clothing->>'accessory' in ('none','watch','necklace','scarf','earrings')
    and p_clothing->>'palette' in ('navy-sage','forest-stone','cobalt-sand','burgundy-slate','monochrome');
$$;

create or replace function public.is_valid_avatar_config(p_config jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p_config) = 'object'
    and not exists (
      select 1 from jsonb_object_keys(p_config) as key
      where key not in ('version','identity','body','face','hair','clothing','presentation')
    )
    and p_config->>'version' = '2'
    and jsonb_typeof(p_config->'identity') = 'object'
    and not exists (select 1 from jsonb_object_keys(p_config->'identity') as key where key not in ('presentation','apparentAge'))
    and p_config#>>'{identity,presentation}' in ('masculine','feminine','androgynous')
    and p_config#>>'{identity,apparentAge}' in ('young-adult','adult','mature')
    and jsonb_typeof(p_config->'body') = 'object'
    and not exists (select 1 from jsonb_object_keys(p_config->'body') as key where key not in ('frame','height','build','shoulders','skinTone','skinUndertone'))
    and p_config#>>'{body,frame}' in ('slim','balanced','athletic','soft','broad')
    and p_config#>>'{body,height}' in ('short','average','tall')
    and p_config#>>'{body,build}' in ('slender','average','toned','muscular','soft','broad')
    and p_config#>>'{body,shoulders}' in ('narrow','balanced','broad')
    and p_config#>>'{body,skinTone}' in ('porcelain','fair','sun','amber','umber','ebony')
    and p_config#>>'{body,skinUndertone}' in ('cool','neutral','warm')
    and jsonb_typeof(p_config->'face') = 'object'
    and not exists (
      select 1 from jsonb_object_keys(p_config->'face') as key
      where key not in ('shape','jaw','cheekbones','eyeShape','eyeColor','browStyle','noseShape','mouthShape','expression','facialHair','skinDetail','glasses')
    )
    and p_config#>>'{face,shape}' in ('oval','round','angular','heart')
    and p_config#>>'{face,jaw}' in ('soft','balanced','defined')
    and p_config#>>'{face,cheekbones}' in ('soft','balanced','high')
    and p_config#>>'{face,eyeShape}' in ('almond','round','hooded','upturned')
    and p_config#>>'{face,eyeColor}' in ('brown','hazel','blue','green','grey','amber')
    and p_config#>>'{face,browStyle}' in ('soft','straight','arched','bold')
    and p_config#>>'{face,noseShape}' in ('straight','soft','wide','aquiline')
    and p_config#>>'{face,mouthShape}' in ('soft','full','wide','defined')
    and p_config#>>'{face,expression}' in ('smile','calm','bright','focused')
    and p_config#>>'{face,facialHair}' in ('none','stubble','moustache','short-beard','full-beard')
    and p_config#>>'{face,skinDetail}' in ('clear','freckles','beauty-mark','sun-kissed')
    and p_config#>>'{face,glasses}' in ('none','round','square','aviator','cat-eye')
    and jsonb_typeof(p_config->'hair') = 'object'
    and not exists (select 1 from jsonb_object_keys(p_config->'hair') as key where key not in ('style','texture','color'))
    and p_config#>>'{hair,style}' in ('wave','crop','curls','bob','buzz','bun','coils','locs','braids','swept')
    and p_config#>>'{hair,texture}' in ('straight','wavy','curly','coily')
    and p_config#>>'{hair,color}' in ('espresso','chestnut','black','copper','gold','silver','auburn','platinum')
    and public.is_valid_avatar_clothing(p_config->'clothing')
    and jsonb_typeof(p_config->'presentation') = 'object'
    and not exists (select 1 from jsonb_object_keys(p_config->'presentation') as key where key not in ('pose','background','lighting','accent'))
    and p_config#>>'{presentation,pose}' in ('neutral','confident','relaxed')
    and p_config#>>'{presentation,background}' in ('sky','mint','sunrise','lilac','ocean','studio')
    and p_config#>>'{presentation,lighting}' in ('soft','bright','warm','cool')
    and p_config#>>'{presentation,accent}' in ('emerald','cobalt','violet','amber');
$$;

create or replace function public.is_valid_avatar_profile(p_profile jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p_profile) = 'object'
    and not exists (
      select 1 from jsonb_object_keys(p_profile) as key
      where key not in ('title','givenName','middleName','familyName','nickname','displayName','pronouns','description','lifeStage','currentWorld','homeLabel','careerTitle','careerOrganisation','goals')
    )
    and char_length(btrim(coalesce(p_profile->>'title',''))) between 0 and 40
    and char_length(btrim(coalesce(p_profile->>'givenName',''))) between 0 and 80
    and char_length(btrim(coalesce(p_profile->>'middleName',''))) between 0 and 120
    and char_length(btrim(coalesce(p_profile->>'familyName',''))) between 0 and 80
    and char_length(btrim(coalesce(p_profile->>'nickname',''))) between 0 and 80
    and char_length(btrim(coalesce(p_profile->>'displayName',''))) between 1 and 80
    and char_length(btrim(coalesce(p_profile->>'pronouns',''))) between 0 and 40
    and char_length(coalesce(p_profile->>'description','')) <= 500
    and p_profile->>'lifeStage' in ('Infant','Toddler','Child','Teen','Young Adult','Adult','Elder')
    and char_length(btrim(coalesce(p_profile->>'currentWorld',''))) between 1 and 80
    and char_length(btrim(coalesce(p_profile->>'homeLabel',''))) between 0 and 120
    and char_length(btrim(coalesce(p_profile->>'careerTitle',''))) between 0 and 120
    and char_length(btrim(coalesce(p_profile->>'careerOrganisation',''))) between 0 and 120
    and jsonb_typeof(p_profile->'goals') = 'array'
    and jsonb_array_length(p_profile->'goals') between 0 and 5
    and not exists (
      select 1 from jsonb_array_elements(p_profile->'goals') as goal(value)
      where jsonb_typeof(value) <> 'object'
        or char_length(btrim(coalesce(value->>'title',''))) not between 1 and 160
        or coalesce(value->>'status','') not in ('active','completed','archived')
        or (coalesce(value->>'id','') <> '' and coalesce(value->>'id','') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$')
        or exists (select 1 from jsonb_object_keys(value) as key where key not in ('id','title','status'))
    );
$$;

create or replace function public.is_valid_avatar_outfits(p_outfits jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p_outfits) = 'array'
    and jsonb_array_length(p_outfits) between 1 and 12
    and not exists (
      select 1 from jsonb_array_elements(p_outfits) as outfit(value)
      where jsonb_typeof(value) <> 'object'
        or coalesce(value->>'key','') !~ '^[a-z0-9][a-z0-9-]{1,47}$'
        or char_length(btrim(coalesce(value->>'name',''))) not between 1 and 60
        or not public.is_valid_avatar_clothing(value->'clothing')
        or exists (select 1 from jsonb_object_keys(value) as key where key not in ('key','name','clothing'))
    )
    and (
      select count(*) = count(distinct value->>'key')
      from jsonb_array_elements(p_outfits) as outfit(value)
    );
$$;

revoke all on function public.is_valid_avatar_clothing(jsonb) from public, anon, authenticated;
revoke all on function public.is_valid_avatar_config(jsonb) from public, anon, authenticated;
revoke all on function public.is_valid_avatar_profile(jsonb) from public, anon, authenticated;
revoke all on function public.is_valid_avatar_outfits(jsonb) from public, anon, authenticated;
grant execute on function public.is_valid_avatar_clothing(jsonb) to service_role;
grant execute on function public.is_valid_avatar_config(jsonb) to service_role;
grant execute on function public.is_valid_avatar_profile(jsonb) to service_role;
grant execute on function public.is_valid_avatar_outfits(jsonb) to service_role;

alter table public.profiles
  add column if not exists honorific_title text not null default '',
  add column if not exists given_name text not null default '',
  add column if not exists middle_name text not null default '',
  add column if not exists family_name text not null default '',
  add column if not exists nickname text not null default '',
  add column if not exists pronouns text not null default '';

alter table public.profiles
  drop constraint if exists profiles_structured_identity_length,
  add constraint profiles_structured_identity_length check (
    char_length(honorific_title) <= 40
    and char_length(given_name) <= 80
    and char_length(middle_name) <= 120
    and char_length(family_name) <= 80
    and char_length(nickname) <= 80
    and char_length(pronouns) <= 40
  );

alter table public.avatars
  add column if not exists current_revision bigint not null default 0,
  add column if not exists active_outfit_key text null;

alter table public.avatars
  add constraint avatars_config_v2 check (public.is_valid_avatar_config(config_json)),
  add constraint avatars_revision_nonnegative check (current_revision >= 0),
  add constraint avatars_source_payload check (
    (source_kind = 'builder' and public.is_valid_avatar_config(config_json))
    or (source_kind = 'portrait' and image_url is not null and public.is_valid_avatar_config(config_json))
  );

create table public.avatar_revisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  base_revision bigint null check (base_revision is null or base_revision >= 0),
  restored_from_revision bigint null check (restored_from_revision is null or restored_from_revision > 0),
  source_surface text not null check (source_surface in ('WEB','CHATGPT_MCP','SYSTEM')),
  config_json jsonb not null check (public.is_valid_avatar_config(config_json)),
  profile_json jsonb not null check (public.is_valid_avatar_profile(profile_json)),
  saved_outfits_json jsonb not null check (public.is_valid_avatar_outfits(saved_outfits_json)),
  active_outfit_key text not null,
  change_summary text not null check (char_length(btrim(change_summary)) between 1 and 240),
  revision_hash text not null check (revision_hash ~ '^[0-9a-f]{64}$'),
  state_version bigint not null check (state_version >= 0),
  event_id uuid null references public.life_events(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, revision)
);

create index avatar_revisions_owner_created_idx on public.avatar_revisions(user_id, created_at desc);

create table public.avatar_outfits (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  outfit_key text not null check (outfit_key ~ '^[a-z0-9][a-z0-9-]{1,47}$'),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  clothing_json jsonb not null check (public.is_valid_avatar_clothing(clothing_json)),
  created_in_revision bigint not null check (created_in_revision > 0),
  updated_in_revision bigint not null check (updated_in_revision > 0),
  archived_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, outfit_key)
);

create index avatar_outfits_owner_active_idx on public.avatar_outfits(user_id, archived_at, updated_at desc);

create table public.avatar_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  revision_id uuid null references public.avatar_revisions(id) on delete set null,
  asset_kind text not null check (asset_kind in ('portrait','full_body')),
  lifecycle_status text not null default 'draft' check (lifecycle_status in ('draft','approved','active','rejected','archived')),
  storage_path text null,
  app_url text null,
  prompt_manifest jsonb null,
  content_hash text null check (content_hash is null or content_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  approved_at timestamptz null,
  activated_at timestamptz null,
  archived_at timestamptz null,
  constraint avatar_assets_location check (storage_path is not null or app_url is not null),
  unique (user_id, id)
);

create index avatar_assets_owner_status_idx on public.avatar_assets(user_id, lifecycle_status, created_at desc);

alter table public.avatars
  add column if not exists portrait_asset_id uuid null,
  add column if not exists full_body_asset_id uuid null;

alter table public.avatar_revisions enable row level security;
alter table public.avatar_outfits enable row level security;
alter table public.avatar_assets enable row level security;

create policy avatar_revisions_owner_read on public.avatar_revisions for select to authenticated
using ((select auth.uid()) = user_id);
create policy avatar_outfits_owner_read on public.avatar_outfits for select to authenticated
using ((select auth.uid()) = user_id);
create policy avatar_assets_owner_read on public.avatar_assets for select to authenticated
using ((select auth.uid()) = user_id);

revoke all on table public.avatar_revisions from anon, authenticated;
revoke all on table public.avatar_outfits from anon, authenticated;
revoke all on table public.avatar_assets from anon, authenticated;
grant select on table public.avatar_revisions to authenticated;
grant select on table public.avatar_outfits to authenticated;
grant select on table public.avatar_assets to authenticated;
grant select, insert, update, delete on table public.avatar_revisions to service_role;
grant select, insert, update, delete on table public.avatar_outfits to service_role;
grant select, insert, update, delete on table public.avatar_assets to service_role;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('avatar-media', 'avatar-media', false, 8388608, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists avatar_media_owner_read on storage.objects;
drop policy if exists avatar_media_owner_insert on storage.objects;
drop policy if exists avatar_media_owner_update on storage.objects;
drop policy if exists avatar_media_owner_delete on storage.objects;

create policy avatar_media_owner_read on storage.objects for select to authenticated
using (bucket_id = 'avatar-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy avatar_media_owner_insert on storage.objects for insert to authenticated
with check (bucket_id = 'avatar-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy avatar_media_owner_update on storage.objects for update to authenticated
using (bucket_id = 'avatar-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id = 'avatar-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy avatar_media_owner_delete on storage.objects for delete to authenticated
using (bucket_id = 'avatar-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

create or replace function private.avatar_profile_snapshot(p_user_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'title', p.honorific_title,
    'givenName', p.given_name,
    'middleName', p.middle_name,
    'familyName', p.family_name,
    'nickname', p.nickname,
    'displayName', p.display_name,
    'pronouns', p.pronouns,
    'description', coalesce(p.description, ''),
    'lifeStage', coalesce(cs.state_json#>>'{profile,lifeStage}', 'Young Adult'),
    'currentWorld', coalesce(cs.state_json#>>'{profile,currentWorld}', 'Willow Creek'),
    'homeLabel', coalesce(cs.state_json#>>'{profile,homeLabel}', ''),
    'careerTitle', coalesce(cs.state_json#>>'{career,displayTitle}', ''),
    'careerOrganisation', coalesce(cs.state_json#>>'{career,displayOrganisation}', ''),
    'goals', coalesce((
      select jsonb_agg(jsonb_build_object('id', g.id::text, 'title', g.title, 'status', g.status) order by g.position)
      from public.goals g where g.user_id = p_user_id
    ), '[]'::jsonb)
  )
  from public.profiles p
  join public.sim_current_state cs on cs.user_id = p.user_id
  where p.user_id = p_user_id;
$$;

create or replace function private.ensure_avatar_revision(p_user_id uuid)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_avatar public.avatars%rowtype;
  v_profile jsonb;
  v_outfits jsonb;
  v_revision_id uuid;
  v_asset_id uuid;
  v_state_version bigint;
begin
  select * into v_avatar from public.avatars where user_id = p_user_id for update;
  if not found then return 0; end if;

  if v_avatar.current_revision > 0 and exists (
    select 1 from public.avatar_revisions where user_id = p_user_id and revision = v_avatar.current_revision
  ) then
    return v_avatar.current_revision;
  end if;

  v_profile := private.avatar_profile_snapshot(p_user_id);
  v_outfits := jsonb_set(public.avatar_default_outfits_v2(), '{0,clothing}', v_avatar.config_json->'clothing', true);
  select state_version into v_state_version from public.sim_current_state where user_id = p_user_id;

  insert into public.avatar_outfits(user_id, outfit_key, name, clothing_json, created_in_revision, updated_in_revision)
  select p_user_id, value->>'key', value->>'name', value->'clothing', 1, 1
  from jsonb_array_elements(v_outfits) as outfit(value)
  on conflict (user_id, outfit_key) do update set
    name = excluded.name,
    clothing_json = excluded.clothing_json,
    updated_in_revision = excluded.updated_in_revision,
    archived_at = null;

  insert into public.avatar_revisions(
    user_id, revision, base_revision, source_surface, config_json, profile_json,
    saved_outfits_json, active_outfit_key, change_summary, revision_hash, state_version
  ) values (
    p_user_id, 1, 0, 'SYSTEM', v_avatar.config_json, v_profile,
    v_outfits, 'everyday-scholar', 'Imported existing avatar',
    encode(extensions.digest(jsonb_build_object('config', v_avatar.config_json, 'profile', v_profile, 'outfits', v_outfits)::text, 'sha256'), 'hex'),
    coalesce(v_state_version, 0)
  ) returning id into v_revision_id;

  if v_avatar.image_url is not null then
    insert into public.avatar_assets(user_id, revision_id, asset_kind, lifecycle_status, app_url, approved_at, activated_at)
    values (p_user_id, v_revision_id, 'portrait', 'active', v_avatar.image_url, now(), now())
    returning id into v_asset_id;
  end if;

  update public.avatars set
    current_revision = 1,
    active_outfit_key = 'everyday-scholar',
    portrait_asset_id = v_asset_id
  where user_id = p_user_id;

  return 1;
end;
$$;

do $$
declare v_user_id uuid;
begin
  for v_user_id in select user_id from public.avatars loop
    perform private.ensure_avatar_revision(v_user_id);
  end loop;
end;
$$;

alter table public.avatars
  add constraint avatars_current_revision_fk
    foreign key (user_id, current_revision) references public.avatar_revisions(user_id, revision)
    deferrable initially deferred,
  add constraint avatars_active_outfit_fk
    foreign key (user_id, active_outfit_key) references public.avatar_outfits(user_id, outfit_key)
    deferrable initially deferred,
  add constraint avatars_portrait_asset_fk
    foreign key (user_id, portrait_asset_id) references public.avatar_assets(user_id, id)
    deferrable initially deferred,
  add constraint avatars_full_body_asset_fk
    foreign key (user_id, full_body_asset_id) references public.avatar_assets(user_id, id)
    deferrable initially deferred;

alter function public.complete_account_onboarding(jsonb) set schema private;
alter function private.complete_account_onboarding(jsonb) rename to complete_account_onboarding_internal_v1;
revoke all on function private.complete_account_onboarding_internal_v1(jsonb) from public, anon, authenticated;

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
begin
  if v_user_id is null then raise exception 'Authentication is required' using errcode = '42501'; end if;
  v_result := private.complete_account_onboarding_internal_v1(p_payload);
  v_revision := private.ensure_avatar_revision(v_user_id);
  return v_result || jsonb_build_object('avatarRevision', v_revision);
end;
$$;

create or replace function public.complete_account_onboarding(p_payload jsonb)
returns jsonb
language sql
security invoker
set search_path = ''
as $$ select private.complete_account_onboarding_v2(p_payload); $$;

alter function public.update_account_avatar(jsonb) set schema private;
alter function private.update_account_avatar(jsonb) rename to update_account_avatar_legacy;
revoke all on function private.update_account_avatar_legacy(jsonb) from public, anon, authenticated;

create or replace function public.update_account_avatar(p_config jsonb)
returns public.avatars
language plpgsql
security invoker
set search_path = ''
as $$
begin
  raise exception 'Avatar writes require a versioned Avatar Studio revision' using errcode = '0A000';
end;
$$;

create or replace function private.save_avatar_revision_internal(
  p_config jsonb,
  p_profile jsonb,
  p_saved_outfits jsonb,
  p_active_outfit_key text,
  p_expected_revision bigint,
  p_observed_state_version bigint,
  p_idempotency_key text,
  p_source_surface text,
  p_change_summary text,
  p_restored_from_revision bigint default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_avatar public.avatars%rowtype;
  v_state public.sim_current_state%rowtype;
  v_existing public.idempotency_keys%rowtype;
  v_command_hash text;
  v_new_revision bigint;
  v_now timestamptz := transaction_timestamp();
  v_next_state jsonb;
  v_commit jsonb;
  v_event_id uuid;
  v_revision_id uuid;
  v_response jsonb;
  v_goal jsonb;
begin
  if v_user_id is null then raise exception 'Authentication is required' using errcode = '42501'; end if;
  if p_expected_revision is null or p_observed_state_version is null then
    raise exception 'Expected avatar revision and observed Sim state version are required' using errcode = '22023';
  end if;
  if p_source_surface not in ('WEB','CHATGPT_MCP') then raise exception 'Invalid source surface' using errcode = '22023'; end if;
  if char_length(p_idempotency_key) not between 8 and 180 then raise exception 'Invalid idempotency key' using errcode = '22023'; end if;
  if char_length(btrim(coalesce(p_change_summary,''))) not between 1 and 240 then raise exception 'Change summary is required' using errcode = '22023'; end if;
  if not public.is_valid_avatar_config(p_config) then raise exception 'Avatar configuration is invalid' using errcode = '22023'; end if;
  if not public.is_valid_avatar_profile(p_profile) then raise exception 'Avatar profile is invalid' using errcode = '22023'; end if;
  if not public.is_valid_avatar_outfits(p_saved_outfits) then raise exception 'Saved outfits are invalid' using errcode = '22023'; end if;
  if not exists (select 1 from jsonb_array_elements(p_saved_outfits) item where item->>'key' = p_active_outfit_key) then
    raise exception 'Active outfit is not present in saved outfits' using errcode = '22023';
  end if;
  if not exists (
    select 1 from jsonb_array_elements(p_saved_outfits) item
    where item->>'key' = p_active_outfit_key and item->'clothing' = p_config->'clothing'
  ) then
    raise exception 'Active outfit must match the current clothing configuration' using errcode = '22023';
  end if;

  v_command_hash := encode(extensions.digest(jsonb_build_object(
    'config', p_config, 'profile', p_profile, 'outfits', p_saved_outfits, 'activeOutfitKey', p_active_outfit_key,
    'expectedRevision', p_expected_revision, 'observedStateVersion', p_observed_state_version,
    'sourceSurface', p_source_surface, 'changeSummary', btrim(p_change_summary), 'restoredFromRevision', p_restored_from_revision
  )::text, 'sha256'), 'hex');

  select * into v_existing from public.idempotency_keys
  where user_id = v_user_id and idempotency_key = p_idempotency_key;
  if found then
    if v_existing.command_hash <> v_command_hash then
      raise exception 'Idempotency key reused for a different avatar revision' using errcode = '23505';
    end if;
    if v_existing.response_json is null then raise exception 'Matching avatar revision is still in progress' using errcode = '40001'; end if;
    return v_existing.response_json;
  end if;

  select * into v_avatar from public.avatars where user_id = v_user_id for update;
  if not found then raise exception 'Avatar not found' using errcode = 'P0002'; end if;
  if v_avatar.current_revision <> p_expected_revision then
    raise exception 'Avatar revision conflict: expected %, current %', p_expected_revision, v_avatar.current_revision using errcode = '40001';
  end if;

  select * into v_state from public.sim_current_state where user_id = v_user_id;
  if not found then raise exception 'Current Sim state not found' using errcode = 'P0002'; end if;
  if v_state.state_version <> p_observed_state_version then
    raise exception 'State version conflict: observed %, current %', p_observed_state_version, v_state.state_version using errcode = '40001';
  end if;

  v_new_revision := v_avatar.current_revision + 1;
  v_next_state := v_state.state_json;
  v_next_state := jsonb_set(v_next_state, '{profile,name}', to_jsonb(btrim(p_profile->>'displayName')), true);
  v_next_state := jsonb_set(v_next_state, '{profile,lifeStage}', to_jsonb(p_profile->>'lifeStage'), true);
  v_next_state := jsonb_set(v_next_state, '{profile,currentWorld}', to_jsonb(btrim(p_profile->>'currentWorld')), true);
  v_next_state := jsonb_set(v_next_state, '{profile,homeLabel}', coalesce(to_jsonb(nullif(btrim(p_profile->>'homeLabel'), '')), 'null'::jsonb), true);
  v_next_state := jsonb_set(v_next_state, '{career}', jsonb_build_object(
    'canonicalTrack', null,
    'canonicalLevel', null,
    'displayTitle', nullif(btrim(p_profile->>'careerTitle'), ''),
    'displayOrganisation', nullif(btrim(p_profile->>'careerOrganisation'), ''),
    'performance', v_state.state_json#>'{career,performance}',
    'idealMood', v_state.state_json#>'{career,idealMood}'
  ), true);
  v_next_state := jsonb_set(v_next_state, '{avatar}', jsonb_build_object(
    'revision', v_new_revision, 'configVersion', 2, 'activeOutfitKey', p_active_outfit_key
  ), true);
  v_next_state := jsonb_set(v_next_state, '{asOf}', to_jsonb(v_now), true);

  v_commit := public.commit_sim_projection(
    v_user_id,
    v_state.sim_id,
    p_idempotency_key,
    v_command_hash,
    p_observed_state_version,
    p_source_surface,
    case when p_restored_from_revision is null then 'avatar_revision_saved' else 'avatar_revision_restored' end,
    v_now,
    v_state.ruleset_version,
    jsonb_build_object(
      'avatarRevision', v_new_revision,
      'baseRevision', p_expected_revision,
      'restoredFromRevision', p_restored_from_revision,
      'activeOutfitKey', p_active_outfit_key,
      'changeSummary', btrim(p_change_summary)
    ),
    v_next_state,
    null
  );
  v_event_id := (v_commit->'eventIds'->>0)::uuid;

  insert into public.avatar_revisions(
    user_id, revision, base_revision, restored_from_revision, source_surface, config_json, profile_json,
    saved_outfits_json, active_outfit_key, change_summary, revision_hash, state_version, event_id
  ) values (
    v_user_id, v_new_revision, p_expected_revision, p_restored_from_revision, p_source_surface, p_config, p_profile,
    p_saved_outfits, p_active_outfit_key, btrim(p_change_summary), v_command_hash,
    (v_commit->>'stateVersion')::bigint, v_event_id
  ) returning id into v_revision_id;

  update public.profiles set
    honorific_title = btrim(p_profile->>'title'),
    given_name = btrim(p_profile->>'givenName'),
    middle_name = btrim(p_profile->>'middleName'),
    family_name = btrim(p_profile->>'familyName'),
    nickname = btrim(p_profile->>'nickname'),
    display_name = btrim(p_profile->>'displayName'),
    pronouns = btrim(p_profile->>'pronouns'),
    description = nullif(btrim(p_profile->>'description'), '')
  where user_id = v_user_id;

  update public.sims set name = btrim(p_profile->>'displayName') where user_id = v_user_id;

  delete from public.goals where user_id = v_user_id;
  for v_goal in select value from jsonb_array_elements(p_profile->'goals') as goal(value) loop
    insert into public.goals(id, user_id, title, position, status)
    values (
      case when coalesce(v_goal->>'id','') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then (v_goal->>'id')::uuid else gen_random_uuid() end,
      v_user_id,
      btrim(v_goal->>'title'),
      (select count(*)::smallint from public.goals where user_id = v_user_id),
      v_goal->>'status'
    );
  end loop;

  update public.avatar_outfits set archived_at = v_now, updated_at = v_now
  where user_id = v_user_id
    and outfit_key not in (select value->>'key' from jsonb_array_elements(p_saved_outfits) as outfit(value));

  insert into public.avatar_outfits(user_id, outfit_key, name, clothing_json, created_in_revision, updated_in_revision)
  select v_user_id, value->>'key', btrim(value->>'name'), value->'clothing', v_new_revision, v_new_revision
  from jsonb_array_elements(p_saved_outfits) as outfit(value)
  on conflict (user_id, outfit_key) do update set
    name = excluded.name,
    clothing_json = excluded.clothing_json,
    updated_in_revision = excluded.updated_in_revision,
    archived_at = null,
    updated_at = v_now;

  update public.avatars set
    source_kind = 'builder',
    config_json = p_config,
    current_revision = v_new_revision,
    active_outfit_key = p_active_outfit_key
  where user_id = v_user_id;

  v_response := jsonb_build_object(
    'accepted', true,
    'avatarRevision', v_new_revision,
    'baseRevision', p_expected_revision,
    'restoredFromRevision', p_restored_from_revision,
    'revisionId', v_revision_id,
    'eventIds', v_commit->'eventIds',
    'stateVersion', v_commit->'stateVersion',
    'sourceSurface', p_source_surface,
    'activeOutfitKey', p_active_outfit_key,
    'undoEligible', true,
    'idempotentReplay', false
  );

  update public.idempotency_keys set response_json = v_response, completed_at = now()
  where user_id = v_user_id and idempotency_key = p_idempotency_key;

  return v_response;
end;
$$;

create or replace function public.save_avatar_revision(
  p_config jsonb,
  p_profile jsonb,
  p_saved_outfits jsonb,
  p_active_outfit_key text,
  p_expected_revision bigint,
  p_observed_state_version bigint,
  p_idempotency_key text,
  p_source_surface text,
  p_change_summary text
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.save_avatar_revision_internal(
    p_config, p_profile, p_saved_outfits, p_active_outfit_key, p_expected_revision,
    p_observed_state_version, p_idempotency_key, p_source_surface, p_change_summary, null
  );
$$;

create or replace function private.restore_avatar_revision_internal(
  p_target_revision bigint,
  p_expected_revision bigint,
  p_observed_state_version bigint,
  p_idempotency_key text,
  p_source_surface text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_target public.avatar_revisions%rowtype;
begin
  if v_user_id is null then raise exception 'Authentication is required' using errcode = '42501'; end if;
  select * into v_target from public.avatar_revisions
  where user_id = v_user_id and revision = p_target_revision;
  if not found then raise exception 'Avatar revision not found' using errcode = 'P0002'; end if;
  if p_target_revision >= p_expected_revision then
    raise exception 'Only an earlier avatar revision can be restored' using errcode = '22023';
  end if;
  return private.save_avatar_revision_internal(
    v_target.config_json,
    v_target.profile_json,
    v_target.saved_outfits_json,
    v_target.active_outfit_key,
    p_expected_revision,
    p_observed_state_version,
    p_idempotency_key,
    p_source_surface,
    'Restored avatar revision ' || p_target_revision::text,
    p_target_revision
  );
end;
$$;

create or replace function public.restore_avatar_revision(
  p_target_revision bigint,
  p_expected_revision bigint,
  p_observed_state_version bigint,
  p_idempotency_key text,
  p_source_surface text
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.restore_avatar_revision_internal(
    p_target_revision, p_expected_revision, p_observed_state_version, p_idempotency_key, p_source_surface
  );
$$;

grant usage on schema private to authenticated, service_role;
revoke all on function private.avatar_profile_snapshot(uuid) from public, anon, authenticated;
revoke all on function private.ensure_avatar_revision(uuid) from public, anon, authenticated;
revoke all on function private.complete_account_onboarding_v2(jsonb) from public, anon;
revoke all on function private.save_avatar_revision_internal(jsonb,jsonb,jsonb,text,bigint,bigint,text,text,text,bigint) from public, anon;
revoke all on function private.restore_avatar_revision_internal(bigint,bigint,bigint,text,text) from public, anon;
grant execute on function private.complete_account_onboarding_v2(jsonb) to authenticated;
grant execute on function private.save_avatar_revision_internal(jsonb,jsonb,jsonb,text,bigint,bigint,text,text,text,bigint) to authenticated;
grant execute on function private.restore_avatar_revision_internal(bigint,bigint,bigint,text,text) to authenticated;

revoke all on function public.complete_account_onboarding(jsonb) from public, anon;
revoke all on function public.update_account_avatar(jsonb) from public, anon;
revoke all on function public.save_avatar_revision(jsonb,jsonb,jsonb,text,bigint,bigint,text,text,text) from public, anon;
revoke all on function public.restore_avatar_revision(bigint,bigint,bigint,text,text) from public, anon;
grant execute on function public.complete_account_onboarding(jsonb) to authenticated;
grant execute on function public.update_account_avatar(jsonb) to authenticated;
grant execute on function public.save_avatar_revision(jsonb,jsonb,jsonb,text,bigint,bigint,text,text,text) to authenticated;
grant execute on function public.restore_avatar_revision(bigint,bigint,bigint,text,text) to authenticated;

notify pgrst, 'reload schema';

