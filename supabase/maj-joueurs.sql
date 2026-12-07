-- =====================================================================
--  Mise à jour : prénom en entier + avatar citron dans le Hall of fame
--  À coller dans Supabase > SQL Editor > New query > Run.
--  Ne supprime rien : les scores déjà enregistrés sont gardés.
-- =====================================================================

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

grant execute on function public.submit_player_score(uuid, text, text, int, uuid) to anon, authenticated;
grant execute on function public.scoreboard(uuid) to anon, authenticated;
