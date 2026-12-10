-- =====================================================================
--  Mise à jour du jeu, TOUT EN UN : défi du jour, fantôme, Mur des Pépins,
--  et tous les skins de citron (y compris les prochains).
--  À coller dans Supabase > SQL Editor > New query > Run.
--  Ne supprime rien : les scores déjà enregistrés sont gardés.
--  Peut être lancé même si maj-jeu-v3.sql / maj-pepins.sql l'ont déjà été.
-- =====================================================================

-- Avatars : tout identifiant simple est accepté (les futurs skins n'auront plus besoin de SQL)
alter table public.scores drop constraint if exists scores_avatar_ok;
alter table public.scores add constraint scores_avatar_ok check (avatar ~ '^[a-z0-9]{2,16}$');

-- Fantôme : la partie record de chaque joueur (position du verre + score dans le temps)
alter table public.scores add column if not exists trace text;
do $$ begin
  alter table public.scores add constraint scores_trace_ok check (trace is null or char_length(trace) <= 12000);
exception when duplicate_object then null; end $$;

-- Défi du jour : même partie pour tout le monde, un classement par jour
create table if not exists public.daily_scores (
  day        date not null,
  player     uuid not null,
  name       text not null check (char_length(name) between 1 and 20 and name !~ '[[:cntrl:]<>]'),
  avatar     text not null default 'classique',
  score      int  not null check (score between 0 and 100000),
  trace      text check (trace is null or char_length(trace) <= 12000),
  updated_at timestamptz not null default now(),
  primary key (day, player)
);
alter table public.daily_scores enable row level security;
drop policy if exists "orga lit les defis" on public.daily_scores;
create policy "orga lit les defis" on public.daily_scores for select to authenticated using (public.is_organizer());
drop policy if exists "orga supprime les defis" on public.daily_scores;
create policy "orga supprime les defis" on public.daily_scores for delete to authenticated using (public.is_organizer());
grant select, delete on public.daily_scores to authenticated;

create or replace function public._avatar_ok(a text) returns boolean language sql immutable as $$
  select a ~ '^[a-z0-9]{2,16}$';
$$;
create or replace function public._paris_day() returns date language sql stable as $$
  select (now() at time zone 'Europe/Paris')::date;
$$;

-- Enregistrement d'un score (classement général), avec la trace pour le fantôme
drop function if exists public.submit_player_score(uuid, text, text, int, uuid);
create or replace function public.submit_player_score(p_player uuid, p_name text, p_avatar text, p_score int,
  p_token uuid default null, p_trace text default null) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_name text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g');
  v_ini  text;
  v_reg  uuid;
begin
  if p_player is null or p_score is null or p_score < 0 or p_score > 100000
     or char_length(v_name) not between 1 and 20 or v_name ~ '[[:cntrl:]<>]'
     or not _avatar_ok(coalesce(p_avatar, '')) or char_length(coalesce(p_trace, '')) > 12000 then
    raise exception 'invalid_input';
  end if;
  v_ini := upper(left(regexp_replace(
    translate(v_name, 'àáâãäåçèéêëìíîïñòóôõöùúûüýÿÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝ',
                      'aaaaaaceeeeiiiinooooouuuuyyAAAAAACEEEEIIIINOOOOOUUUUY'),
    '[^A-Za-z0-9]', '', 'g'), 3));
  if v_ini = '' then v_ini := 'CIT'; end if;
  if p_token is not null then select id into v_reg from registrations where token = p_token; end if;
  insert into scores (player, initials, name, avatar, score, registration_id, trace)
  values (p_player, v_ini, v_name, p_avatar, p_score, v_reg, p_trace)
  on conflict (player) do update
    set initials = excluded.initials,
        name = excluded.name,
        avatar = excluded.avatar,
        registration_id = coalesce(excluded.registration_id, scores.registration_id),
        trace = case when excluded.score > scores.score and excluded.trace is not null then excluded.trace else scores.trace end,
        score = greatest(scores.score, excluded.score),
        updated_at = now();
  -- le nouveau citron apparaît aussi tout de suite dans le défi du jour
  update daily_scores set name = v_name, avatar = p_avatar where player = p_player and day = _paris_day();
end $$;

-- Score du défi du jour (le jour est celui de Paris, calculé par la base)
create or replace function public.submit_daily(p_player uuid, p_name text, p_avatar text, p_score int, p_trace text default null) returns void
language plpgsql security definer set search_path = public as $$
declare v_name text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g');
begin
  if p_player is null or p_score is null or p_score < 0 or p_score > 100000
     or char_length(v_name) not between 1 and 20 or v_name ~ '[[:cntrl:]<>]'
     or not _avatar_ok(coalesce(p_avatar, '')) or char_length(coalesce(p_trace, '')) > 12000 then
    raise exception 'invalid_input';
  end if;
  insert into daily_scores (day, player, name, avatar, score, trace)
  values (_paris_day(), p_player, v_name, p_avatar, p_score, p_trace)
  on conflict (day, player) do update
    set name = excluded.name, avatar = excluded.avatar,
        trace = case when excluded.score > daily_scores.score and excluded.trace is not null then excluded.trace else daily_scores.trace end,
        score = greatest(daily_scores.score, excluded.score),
        updated_at = now();
end $$;

-- Classement du défi du jour
create or replace function public.daily_board(p_player uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'day', _paris_day(),
    'top', coalesce((
      select json_agg(t) from (
        select name, avatar, score, (player = p_player) as me
        from daily_scores where day = _paris_day() and score > 0
        order by score desc, updated_at asc limit 50
      ) t), '[]'::json),
    'mine', (
      select json_build_object('score', d.score,
        'rank', (select count(*) + 1 from daily_scores o where o.day = d.day and o.score > d.score))
      from daily_scores d where d.day = _paris_day() and d.player = p_player)
  );
$$;

-- Fantôme : la partie record du n°1 (général ou défi du jour)
create or replace function public.ghost(p_daily boolean default false) returns json
language sql stable security definer set search_path = public as $$
  select case when p_daily then (
    select json_build_object('name', name, 'avatar', avatar, 'score', score, 'trace', trace)
    from daily_scores where day = _paris_day() and trace is not null order by score desc, updated_at asc limit 1)
  else (
    select json_build_object('name', coalesce(name, initials), 'avatar', avatar, 'score', score, 'trace', trace)
    from scores where trace is not null order by score desc, updated_at asc limit 1)
  end;
$$;

-- Classement général : 50 places au lieu de 10
create or replace function public.scoreboard(p_player uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'top', coalesce((
      select json_agg(t) from (
        select initials, coalesce(name, initials) as name, avatar, score, (player = p_player) as me
        from scores order by score desc, updated_at asc limit 50
      ) t), '[]'::json),
    'mine', (
      select json_build_object('score', s.score, 'name', s.name, 'avatar', s.avatar,
                               'rank', (select count(*) + 1 from scores o where o.score > s.score))
      from scores s where s.player = p_player)
  );
$$;

grant execute on function public.scoreboard(uuid) to anon, authenticated;
grant execute on function public.submit_player_score(uuid, text, text, int, uuid, text) to anon, authenticated;
grant execute on function public.submit_daily(uuid, text, text, int, text) to anon, authenticated;
grant execute on function public.daily_board(uuid) to anon, authenticated;
grant execute on function public.ghost(boolean) to anon, authenticated;
grant execute on function public._avatar_ok(text) to anon, authenticated;
grant execute on function public._paris_day() to anon, authenticated;

-- ---------------------------------------------------------------------
--  Le Mur des Pépins
-- ---------------------------------------------------------------------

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
