-- Source-equivalent hardening migration: helper functions use fixed search_path;
-- legacy public rls_auto_enable is no longer executable by anon/authenticated;
-- owner policies use scalar auth.uid initplans; FK covering indexes added.
select 1;
