-- Deletes accounts with no sign-in or saved progress for 35 days. Runs hourly
-- at :23, so an inactive account goes within an hour of reaching 35 days.
--
-- game_hub_purge_inactive() is defined in 20270102000000_game_accounts.sql.
-- The Edge Function also calls it quietly on sign-in and sign-up, so the
-- 35-day cleanup still happens if this schedule is ever removed.
create extension if not exists pg_cron;

select cron.schedule(
  'game-hub-purge-inactive',
  '23 * * * *',
  $cron$select public.game_hub_purge_inactive();$cron$
);
