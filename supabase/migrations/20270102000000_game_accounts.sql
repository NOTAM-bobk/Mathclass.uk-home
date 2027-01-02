-- Username and password accounts for saved progress in the popular games.
--
-- Objects are namespaced game_hub_* so they can share a Supabase project with
-- other apps. Only the polytrack-player Edge Function calls these tables, with
-- the service role key. Row Level Security stays on with no client policies,
-- and every direct client role is revoked.
--
-- Passwords are stored only as a PBKDF2-HMAC-SHA256 hash with a random salt.
-- Session tokens are random; only their SHA-256 hash is stored here.
--
-- game_hub_players.last_seen_at is touched on sign-in and at most once a day
-- while the player uses the site. game_hub_purge_inactive() deletes every
-- account (and, by cascade, its sessions and saved progress) that has been
-- inactive for 35 days. An hourly database schedule calls it, and the Edge
-- Function calls it quietly on sign-in and sign-up as a second guarantee.

create table if not exists public.game_hub_players (
  id uuid primary key default gen_random_uuid(),
  username text not null check (char_length(username) between 3 and 20),
  username_key text not null unique check (char_length(username_key) between 3 and 20),
  password_hash text not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists game_hub_players_last_seen_idx
  on public.game_hub_players (last_seen_at);

create table if not exists public.game_hub_sessions (
  token_hash text primary key check (char_length(token_hash) = 64),
  player_id uuid not null references public.game_hub_players(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists game_hub_sessions_player_idx
  on public.game_hub_sessions (player_id);

create table if not exists public.game_hub_saves (
  player_id uuid not null references public.game_hub_players(id) on delete cascade,
  game_id text not null check (char_length(game_id) between 1 and 80),
  data jsonb not null,
  data_hash text not null,
  size_bytes integer not null check (size_bytes >= 0 and size_bytes <= 300000),
  updated_at timestamptz not null default now(),
  primary key (player_id, game_id)
);

-- Fixed-window counters for sign-up and sign-in rate limits. No raw IP address
-- is stored: the Edge Function sends a one-way hash.
create table if not exists public.game_hub_attempts (
  key text primary key,
  count integer not null default 0 check (count >= 0),
  window_start timestamptz not null default now()
);

create index if not exists game_hub_attempts_window_idx
  on public.game_hub_attempts (window_start);

alter table public.game_hub_players enable row level security;
alter table public.game_hub_sessions enable row level security;
alter table public.game_hub_saves enable row level security;
alter table public.game_hub_attempts enable row level security;

revoke all on table public.game_hub_players from public, anon, authenticated;
revoke all on table public.game_hub_sessions from public, anon, authenticated;
revoke all on table public.game_hub_saves from public, anon, authenticated;
revoke all on table public.game_hub_attempts from public, anon, authenticated;

grant select, insert, update, delete on table public.game_hub_players to service_role;
grant select, insert, update, delete on table public.game_hub_sessions to service_role;
grant select, insert, update, delete on table public.game_hub_saves to service_role;
grant select, insert, update, delete on table public.game_hub_attempts to service_role;

-- Atomic fixed-window limiter. One upsert-then-lock transaction keeps two
-- simultaneous requests from both reading the same count.
create or replace function public.game_hub_check_rate_limit(
  p_key text,
  p_max integer,
  p_window_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_window interval := make_interval(secs => p_window_seconds);
  v_row public.game_hub_attempts%rowtype;
begin
  if p_key is null or char_length(p_key) = 0 or p_max < 1 or p_window_seconds < 1 then
    raise exception 'invalid rate limit arguments';
  end if;

  insert into public.game_hub_attempts (key, count, window_start)
  values (p_key, 0, v_now)
  on conflict (key) do nothing;

  select * into v_row
  from public.game_hub_attempts
  where key = p_key
  for update;

  if v_now >= v_row.window_start + v_window then
    update public.game_hub_attempts
    set count = 1, window_start = v_now
    where key = p_key;
    return jsonb_build_object('allowed', true, 'resetIn', p_window_seconds);
  end if;

  if v_row.count >= p_max then
    return jsonb_build_object(
      'allowed', false,
      'resetIn', greatest(1, ceil(extract(epoch from (v_row.window_start + v_window - v_now)))::integer)
    );
  end if;

  update public.game_hub_attempts
  set count = count + 1
  where key = p_key;

  return jsonb_build_object(
    'allowed', true,
    'resetIn', greatest(1, ceil(extract(epoch from (v_row.window_start + v_window - v_now)))::integer)
  );
end;
$$;

revoke all on function public.game_hub_check_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.game_hub_check_rate_limit(text, integer, integer)
  to service_role;

-- Deletes every account with no session activity or saved progress in the last 35 days.
-- Sessions and saves follow through the foreign key cascades. Old rate-limit
-- counters are cleared at the same time. Returns the number of accounts
-- removed. The optional p_now argument lets an operator test the cut-off.
create or replace function public.game_hub_purge_inactive(p_now timestamptz default now())
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_deleted integer := 0;
begin
  delete from public.game_hub_players
  where last_seen_at < p_now - interval '35 days';
  get diagnostics v_deleted = row_count;

  delete from public.game_hub_attempts
  where window_start < p_now - interval '1 day';

  return v_deleted;
end;
$$;

revoke all on function public.game_hub_purge_inactive(timestamptz)
  from public, anon, authenticated;
grant execute on function public.game_hub_purge_inactive(timestamptz)
  to service_role;
