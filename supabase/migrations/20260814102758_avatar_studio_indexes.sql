create index avatar_assets_revision_fk_idx on public.avatar_assets(revision_id);
create index avatar_revisions_event_fk_idx on public.avatar_revisions(event_id);
create index avatars_current_revision_fk_idx on public.avatars(user_id, current_revision);
create index avatars_active_outfit_fk_idx on public.avatars(user_id, active_outfit_key);
create index avatars_portrait_asset_fk_idx on public.avatars(user_id, portrait_asset_id)
where portrait_asset_id is not null;
create index avatars_full_body_asset_fk_idx on public.avatars(user_id, full_body_asset_id)
where full_body_asset_id is not null;

