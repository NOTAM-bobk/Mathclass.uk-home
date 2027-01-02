-- Removes expired sessions and stale rate-limit rows with the 35-day purge, so
-- an active player who signs in on several devices does not keep dead session
-- rows forever. The 35-day account deletion rule stays the same.

create or replace function public.game_hub_purge_inactive(p_now timestamptz default now())
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_deleted integer := 0;
begin
  delete from public.game_hub_sessions
  where expires_at < p_now;

  delete from public.game_hub_players
  where last_seen_at < p_now - interval '35 days';
  get diagnostics v_deleted = row_count;

  delete from public.game_hub_attempts
  where window_start < p_now - interval '1 day';

  return v_deleted;
end;
$$;
