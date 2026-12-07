-- =====================================================================
--  Mise à jour : droits de lecture/écriture pour l'espace pro.
--  Les projets Supabase récents ne donnent plus ces droits d'office.
--  À coller dans Supabase > SQL Editor > New query > Run (relançable sans risque).
--  Les règles de sécurité (RLS) restent actives : seuls les organisateurs
--  voient les inscriptions, et les invités ne lisent rien directement.
-- =====================================================================
grant usage on schema public to anon, authenticated;
grant select on public.settings to anon, authenticated;
grant update on public.settings to authenticated;
grant select, update, delete on public.registrations to authenticated;
grant select, delete on public.scores to authenticated;
grant execute on all functions in schema public to anon, authenticated;
