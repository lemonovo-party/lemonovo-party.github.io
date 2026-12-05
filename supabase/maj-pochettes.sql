-- Mise à jour : morceaux des pochettes DJ. À coller dans Supabase > SQL Editor > New query > Run.

-- ---------------------------------------------------------------------
-- Morceaux des pochettes DJ (lien YouTube + moment du refrain, &t=secondes)
-- ---------------------------------------------------------------------
alter table public.settings add column if not exists track_a text not null default 'https://www.youtube.com/watch?v=o8QlowbrgJY&t=270';
alter table public.settings add column if not exists track_b text not null default 'https://www.youtube.com/watch?v=Hg3G1E2tNCA&t=137';
alter table public.settings add column if not exists track_c text not null default 'https://www.youtube.com/watch?v=a1Femq4NPxs&t=85';
