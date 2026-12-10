-- =====================================================================
--  Mise à jour : le Mur des Pépins (les « distinctions » des plus nuls)
--  À coller dans Supabase > SQL Editor > New query > Run.
--  Ne supprime rien. À lancer APRÈS maj-jeu-v3.sql.
-- =====================================================================

-- Statistiques par joueur : parties jouées et citrons écrasés par terre
alter table public.scores add column if not exists games int not null default 0;
alter table public.scores add column if not exists drops int not null default 0;

-- Compte une partie (appelé à chaque game over)
create or replace function public.count_game(p_player uuid, p_drops int) returns void
language sql security definer set search_path = public as $$
  update scores set games = games + 1, drops = drops + least(greatest(coalesce(p_drops, 0), 0), 300)
  where player = p_player;
$$;

-- Le Mur des Pépins : seulement les joueurs qui ont mis leur prénom,
-- et seulement quand il y a assez de monde pour que ce soit drôle
create or replace function public.wall_of_shame() returns json
language sql stable security definer set search_path = public as $$
  with p as (
    select coalesce(name, initials) as name, avatar, score, games, drops from scores
    where score > 0 and name is not null and lower(name) <> 'citron'
  )
  select case when (select count(*) from p) < 4 then null else json_build_object(
    'moisi', (select json_build_object('name', name, 'avatar', avatar, 'score', score)
              from p order by score asc, games desc limit 1),
    'beurre', (select json_build_object('name', name, 'avatar', avatar, 'drops', drops)
               from p where drops >= 10 order by drops desc limit 1),
    'acharne', (select json_build_object('name', name, 'avatar', avatar, 'games', games, 'score', score)
                from p where games >= 5 order by score::numeric / games asc, games desc limit 1)
  ) end;
$$;

grant execute on function public.count_game(uuid, int) to anon, authenticated;
grant execute on function public.wall_of_shame() to anon, authenticated;
