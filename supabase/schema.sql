-- =====================================================================
--  THE SATURDAY LEMONOVO · schéma Supabase
--  À coller en entier dans Supabase > SQL Editor > New query > Run.
--  Le script peut être relancé sans risque (il ne supprime rien).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------

-- Emails autorisés à ouvrir la partie pro
create table if not exists public.organizers (
  email text primary key
);

-- Réglages affichés sur la page (une seule ligne, id = 1)
create table if not exists public.settings (
  id          int primary key default 1 check (id = 1),
  lieu        text not null default '',
  wero_phone  text not null default '06 29 16 60 78',
  wero_name   text not null default '',
  updated_at  timestamptz not null default now()
);
insert into public.settings (id, lieu)
values (1, '20 rue Raphael Daillan, 13910 Maillane')
on conflict (id) do nothing;

-- Playlist du jukebox : liens YouTube, un par ligne (ou un lien de playlist)
alter table public.settings add column if not exists playlist text not null
  default E'https://www.youtube.com/watch?v=xa-Wt86xyTg\nhttps://www.youtube.com/watch?v=2Rp7r5ZcmXk\nhttps://www.youtube.com/watch?v=1mRU-6F9CZU\nhttps://www.youtube.com/watch?v=V9Suvx0K5Eo';

-- Réservations. `token` est le secret du lien perso de chaque invité.
create table if not exists public.registrations (
  id           uuid primary key default gen_random_uuid(),
  token        uuid not null unique default gen_random_uuid(),
  first_name   text not null check (char_length(first_name) between 1 and 40),
  last_name    text not null check (char_length(last_name) between 1 and 60),
  email        text not null check (char_length(email) between 3 and 120),
  phone        text not null default '' check (char_length(phone) <= 20),
  party_size   int  not null check (party_size between 1 and 8),
  guests       text[] not null default '{}',
  note         text not null default '' check (char_length(note) <= 200),
  paid_amount  int  not null default 0,
  paid_at      timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create unique index if not exists registrations_email_key on public.registrations (lower(email));

-- Hall of fame du jeu « Citron pressé » (meilleur score par joueur)
create table if not exists public.scores (
  player      uuid primary key,
  initials    text not null check (initials ~ '^[A-Z0-9]{1,3}$'),
  score       int  not null check (score between 0 and 100000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.organizers    enable row level security;
alter table public.settings      enable row level security;
alter table public.registrations enable row level security;
alter table public.scores        enable row level security;

-- ---------------------------------------------------------------------
-- Morceaux des pochettes DJ (lien YouTube + moment du refrain, &t=secondes)
-- ---------------------------------------------------------------------
alter table public.settings add column if not exists track_a text not null default 'https://www.youtube.com/watch?v=o8QlowbrgJY&t=270';
alter table public.settings add column if not exists track_b text not null default 'https://www.youtube.com/watch?v=PSGcbwRasmY&t=75';
alter table public.settings add column if not exists track_c text not null default 'https://www.youtube.com/watch?v=a1Femq4NPxs&t=85';

-- ---------------------------------------------------------------------
-- Qui est organisateur ?
-- ---------------------------------------------------------------------
create or replace function public.is_organizer() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from organizers
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ---------------------------------------------------------------------
-- Règles d'accès (RLS)
--  · les invités n'ont AUCUN accès direct aux tables : ils passent par
--    les fonctions plus bas, qui n'exposent que ce qu'il faut ;
--  · les organisateurs connectés lisent et modifient tout.
-- ---------------------------------------------------------------------
drop policy if exists "reglages lisibles par tous" on public.settings;
create policy "reglages lisibles par tous" on public.settings
  for select to anon, authenticated using (true);

drop policy if exists "orga modifie les reglages" on public.settings;
create policy "orga modifie les reglages" on public.settings
  for update to authenticated using (public.is_organizer()) with check (public.is_organizer());

drop policy if exists "orga lit les reservations" on public.registrations;
create policy "orga lit les reservations" on public.registrations
  for select to authenticated using (public.is_organizer());

drop policy if exists "orga modifie les reservations" on public.registrations;
create policy "orga modifie les reservations" on public.registrations
  for update to authenticated using (public.is_organizer()) with check (public.is_organizer());

drop policy if exists "orga supprime les reservations" on public.registrations;
create policy "orga supprime les reservations" on public.registrations
  for delete to authenticated using (public.is_organizer());

drop policy if exists "orga lit les scores" on public.scores;
create policy "orga lit les scores" on public.scores
  for select to authenticated using (public.is_organizer());

drop policy if exists "orga supprime les scores" on public.scores;
create policy "orga supprime les scores" on public.scores
  for delete to authenticated using (public.is_organizer());

-- ---------------------------------------------------------------------
-- Fonctions publiques (partie réservation)
-- ---------------------------------------------------------------------
create or replace function public._check_reservation(
  p_first text, p_last text, p_email text, p_phone text, p_size int, p_guests text[], p_note text
) returns void language plpgsql immutable as $$
begin
  if coalesce(trim(p_first), '') = '' or char_length(trim(p_first)) > 40
     or coalesce(trim(p_last), '') = '' or char_length(trim(p_last)) > 60
     or coalesce(trim(p_email), '') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(p_email) > 120
     or char_length(coalesce(p_phone, '')) > 20
     or char_length(coalesce(p_note, '')) > 200
     or p_size is null or p_size < 1 or p_size > 8
     or coalesce(array_length(p_guests, 1), 0) <> p_size - 1
     or exists (select 1 from unnest(coalesce(p_guests, '{}')) g where coalesce(trim(g), '') = '' or char_length(trim(g)) > 60)
  then
    raise exception 'invalid_input';
  end if;
end $$;

create or replace function public.register(
  p_first text, p_last text, p_email text, p_phone text, p_size int, p_guests text[], p_note text
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_token uuid;
begin
  perform _check_reservation(p_first, p_last, p_email, p_phone, p_size, p_guests, p_note);
  if (select count(*) from registrations) >= 400 then raise exception 'full'; end if;
  if exists (select 1 from registrations where lower(email) = lower(trim(p_email))) then
    raise exception 'email_exists';
  end if;
  insert into registrations (first_name, last_name, email, phone, party_size, guests, note)
  values (trim(p_first), trim(p_last), lower(trim(p_email)), coalesce(trim(p_phone), ''), p_size,
          array(select trim(g) from unnest(coalesce(p_guests, '{}')) g), coalesce(trim(p_note), ''))
  returning token into v_token;
  return v_token;
end $$;

create or replace function public.update_reservation(
  p_token uuid, p_first text, p_last text, p_email text, p_phone text, p_size int, p_guests text[], p_note text
) returns void language plpgsql security definer set search_path = public as $$
begin
  perform _check_reservation(p_first, p_last, p_email, p_phone, p_size, p_guests, p_note);
  if exists (select 1 from registrations where lower(email) = lower(trim(p_email)) and token <> p_token) then
    raise exception 'email_exists';
  end if;
  update registrations set
    first_name = trim(p_first), last_name = trim(p_last), email = lower(trim(p_email)),
    phone = coalesce(trim(p_phone), ''), party_size = p_size,
    guests = array(select trim(g) from unnest(coalesce(p_guests, '{}')) g),
    note = coalesce(trim(p_note), ''), updated_at = now()
  where token = p_token;
  if not found then raise exception 'not_found'; end if;
end $$;

create or replace function public.cancel_reservation(p_token uuid) returns void
language sql security definer set search_path = public as $$
  delete from registrations where token = p_token;
$$;

create or replace function public.my_reservation(p_token uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'id', id, 'first_name', first_name, 'last_name', last_name, 'email', email, 'phone', phone,
    'party_size', party_size, 'guests', guests, 'note', note, 'paid_amount', paid_amount,
    'created_at', created_at)
  from registrations where token = p_token;
$$;

-- Le « panier » public : prénom + initiale du nom seulement
create or replace function public.public_basket()
returns table (id uuid, first_name text, last_initial text, party_size int, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select id, first_name, upper(left(last_name, 1)), party_size, created_at
  from registrations order by created_at;
$$;

-- Hall of fame
create or replace function public.scoreboard(p_player uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'top', coalesce((
      select json_agg(t) from (
        select initials, score, (player = p_player) as me
        from scores order by score desc, updated_at asc limit 10
      ) t), '[]'::json),
    'mine', (
      select json_build_object('score', s.score, 'rank', (select count(*) + 1 from scores o where o.score > s.score))
      from scores s where s.player = p_player)
  );
$$;

create or replace function public.submit_score(p_player uuid, p_initials text, p_score int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_player is null or coalesce(p_initials, '') !~ '^[A-Z0-9]{1,3}$' or p_score is null or p_score < 0 or p_score > 100000 then
    raise exception 'invalid_input';
  end if;
  insert into scores (player, initials, score) values (p_player, p_initials, p_score)
  on conflict (player) do update
    set initials = excluded.initials,
        score = greatest(scores.score, excluded.score),
        updated_at = now();
end $$;

-- ---------------------------------------------------------------------
-- Joueurs : prénom en entier + avatar citron
-- ---------------------------------------------------------------------
alter table public.scores add column if not exists name   text;
alter table public.scores add column if not exists avatar text not null default 'classique';
-- réservation du joueur (pour remettre l’entrée offerte au meilleur score)
alter table public.scores add column if not exists registration_id uuid references public.registrations(id) on delete set null;

do $$ begin
  alter table public.scores add constraint scores_name_ok
    check (name is null or (char_length(name) between 1 and 20 and name !~ '[[:cntrl:]<>]'));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.scores add constraint scores_avatar_ok
    check (avatar in ('classique','vert','meyer','rose','yuzu','caviar','bouddha','rondelle','disco'));
exception when duplicate_object then null; end $$;

-- Classement : renvoie aussi le prénom et l’avatar
create or replace function public.scoreboard(p_player uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'top', coalesce((
      select json_agg(t) from (
        select initials, coalesce(name, initials) as name, avatar, score, (player = p_player) as me
        from scores order by score desc, updated_at asc limit 10
      ) t), '[]'::json),
    'mine', (
      select json_build_object('score', s.score, 'name', s.name, 'avatar', s.avatar,
                               'rank', (select count(*) + 1 from scores o where o.score > s.score))
      from scores s where s.player = p_player)
  );
$$;

-- Enregistre un score avec le prénom et l’avatar (garde toujours le meilleur score)
drop function if exists public.submit_player_score(uuid, text, text, int);
create or replace function public.submit_player_score(p_player uuid, p_name text, p_avatar text, p_score int, p_token uuid default null) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_name text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g');
  v_ini  text;
  v_reg  uuid;
begin
  if p_player is null or p_score is null or p_score < 0 or p_score > 100000
     or char_length(v_name) not between 1 and 20 or v_name ~ '[[:cntrl:]<>]'
     or coalesce(p_avatar, '') not in ('classique','vert','meyer','rose','yuzu','caviar','bouddha','rondelle','disco') then
    raise exception 'invalid_input';
  end if;
  -- initiales (anciennes versions du site) : 3 premières lettres sans accent
  v_ini := upper(left(regexp_replace(
    translate(v_name, 'àáâãäåçèéêëìíîïñòóôõöùúûüýÿÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝ',
                      'aaaaaaceeeeiiiinooooouuuuyyAAAAAACEEEEIIIINOOOOOUUUUY'),
    '[^A-Za-z0-9]', '', 'g'), 3));
  if v_ini = '' then v_ini := 'CIT'; end if;
  if p_token is not null then select id into v_reg from registrations where token = p_token; end if;
  insert into scores (player, initials, name, avatar, score, registration_id) values (p_player, v_ini, v_name, p_avatar, p_score, v_reg)
  on conflict (player) do update
    set initials = excluded.initials,
        name = excluded.name,
        avatar = excluded.avatar,
        registration_id = coalesce(excluded.registration_id, scores.registration_id),
        score = greatest(scores.score, excluded.score),
        updated_at = now();
end $$;

-- ---------------------------------------------------------------------
-- Jeu v3 : défi du jour, fantôme, nouveaux avatars, classement à 50
-- ---------------------------------------------------------------------
-- Avatars autorisés (les 9 d'origine + 8 nouveaux)
alter table public.scores drop constraint if exists scores_avatar_ok;
alter table public.scores add constraint scores_avatar_ok check (avatar in (
  'classique','vert','meyer','rose','yuzu','caviar','bouddha','rondelle','disco',
  'givre','pirate','sorbet','casque','smoking','cosmique','or','licorne'));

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
  select a in ('classique','vert','meyer','rose','yuzu','caviar','bouddha','rondelle','disco',
               'givre','pirate','sorbet','casque','smoking','cosmique','or','licorne');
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
-- Le Mur des Pépins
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

-- ---------------------------------------------------------------------
-- Droits (les projets Supabase récents ne les donnent plus d'office)
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.settings to anon, authenticated;
grant update on public.settings to authenticated;
grant select, update, delete on public.registrations to authenticated;
grant select, delete on public.scores to authenticated;
grant execute on all functions in schema public to anon, authenticated;

-- ---------------------------------------------------------------------
-- Temps réel pour la partie pro (nouvelles inscriptions en direct)
-- ---------------------------------------------------------------------
do $$ begin
  alter publication supabase_realtime add table public.registrations;
exception when duplicate_object then null; when undefined_object then null;
end $$;

-- ---------------------------------------------------------------------
-- ✏️  À FAIRE : ajoute ici l'email de chaque organisateur, puis Run.
-- ---------------------------------------------------------------------
-- insert into public.organizers (email) values ('ton.email@exemple.fr') on conflict do nothing;
