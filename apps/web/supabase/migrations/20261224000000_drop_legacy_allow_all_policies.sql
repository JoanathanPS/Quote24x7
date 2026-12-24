-- Drop the 19 permissive "Allow all access to ..." policies left over from the
-- first schema version. Each was FOR ALL, role public, USING (true) WITH CHECK (true),
-- which let anyone holding the anon key read and write these tables.
--
-- RLS stays enabled on every table. With no policy for anon or authenticated,
-- only the service role (which bypasses RLS) can reach them. The server uses the
-- service role only (apps/web/src/server/config.ts). No rows are touched.

drop policy if exists "Allow all access to ai_decisions" on public.ai_decisions;
drop policy if exists "Allow all access to catalogue_addon_grants" on public.catalogue_addon_grants;
drop policy if exists "Allow all access to catalogue_addons" on public.catalogue_addons;
drop policy if exists "Allow all access to catalogue_feature_matrix" on public.catalogue_feature_matrix;
drop policy if exists "Allow all access to catalogue_plan_addon_compat" on public.catalogue_plan_addon_compat;
drop policy if exists "Allow all access to catalogue_plan_addon_prices" on public.catalogue_plan_addon_prices;
drop policy if exists "Allow all access to catalogue_plan_entitlements" on public.catalogue_plan_entitlements;
drop policy if exists "Allow all access to catalogue_plan_families" on public.catalogue_plan_families;
drop policy if exists "Allow all access to catalogue_plan_family_members" on public.catalogue_plan_family_members;
drop policy if exists "Allow all access to catalogue_plans" on public.catalogue_plans;
drop policy if exists "Allow all access to catalogue_sources" on public.catalogue_sources;
drop policy if exists "Allow all access to catalogue_units" on public.catalogue_units;
drop policy if exists "Allow all access to catalogue_versions" on public.catalogue_versions;
drop policy if exists "Allow all access to deliveries" on public.deliveries;
drop policy if exists "Allow all access to email_messages" on public.email_messages;
drop policy if exists "Allow all access to email_threads" on public.email_threads;
drop policy if exists "Allow all access to processed_messages" on public.processed_messages;
drop policy if exists "Allow all access to quotes" on public.quotes;
drop policy if exists "Allow all access to requirement_profiles" on public.requirement_profiles;
