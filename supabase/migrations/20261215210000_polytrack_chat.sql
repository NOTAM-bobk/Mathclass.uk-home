-- Supabase chat backend for Math Class.
--
-- The Edge Function "polytrack-chat" is the only caller. It uses the service
-- role key, so Row Level Security stays on with no anon policies and every
-- direct client role is revoked. Messages and photos are kept indefinitely.

create table if not exists public.chat_messages (
  id uuid primary key,
  created_at timestamptz not null default now(),
  author text not null check (char_length(author) between 1 and 32),
  text text not null default '' check (char_length(text) <= 280),
  image_url text not null default '',
  ip_hash text not null default ''
);

-- The chat reads the newest page with `order by created_at desc, id desc`.
create index if not exists chat_messages_created_at_id_idx
  on public.chat_messages (created_at desc, id desc);

create table if not exists public.chat_usernames (
  name_key text primary key,
  name text not null check (char_length(name) between 1 and 24),
  owner_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_images (
  id uuid primary key,
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp', 'image/gif')),
  size integer not null check (size > 0 and size <= 512000),
  created_at timestamptz not null default now(),
  ip_hash text not null default ''
);

create table if not exists public.chat_rate_limits (
  key text primary key,
  count integer not null default 1 check (count >= 0),
  first_seen bigint not null,
  last_seen bigint not null
);

create index if not exists chat_rate_limits_last_seen_idx
  on public.chat_rate_limits (last_seen);

alter table public.chat_messages enable row level security;
alter table public.chat_usernames enable row level security;
alter table public.chat_images enable row level security;
alter table public.chat_rate_limits enable row level security;

revoke all on table public.chat_messages from public, anon, authenticated;
revoke all on table public.chat_usernames from public, anon, authenticated;
revoke all on table public.chat_images from public, anon, authenticated;
revoke all on table public.chat_rate_limits from public, anon, authenticated;

grant select, insert, update, delete on table public.chat_messages to service_role;
grant select, insert, update, delete on table public.chat_usernames to service_role;
grant select, insert, update, delete on table public.chat_images to service_role;
grant select, insert, update, delete on table public.chat_rate_limits to service_role;

-- Atomic fixed-window limiter. One upsert-then-lock transaction keeps two
-- simultaneous requests from both reading the same count.
create or replace function public.chat_check_rate_limit(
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
  v_now bigint := floor(extract(epoch from clock_timestamp()))::bigint;
  v_row public.chat_rate_limits%rowtype;
begin
  if p_key is null or char_length(p_key) = 0 or p_max < 1 or p_window_seconds < 1 then
    raise exception 'invalid rate limit arguments';
  end if;

  insert into public.chat_rate_limits (key, count, first_seen, last_seen)
  values (p_key, 0, v_now, v_now)
  on conflict (key) do nothing;

  select * into v_row
  from public.chat_rate_limits
  where key = p_key
  for update;

  if v_now - v_row.first_seen > p_window_seconds then
    update public.chat_rate_limits
    set count = 1, first_seen = v_now, last_seen = v_now
    where key = p_key;
    return jsonb_build_object('allowed', true, 'resetIn', p_window_seconds);
  end if;

  if v_row.count >= p_max then
    return jsonb_build_object(
      'allowed', false,
      'resetIn', greatest(1, p_window_seconds - (v_now - v_row.first_seen))
    );
  end if;

  update public.chat_rate_limits
  set count = count + 1, last_seen = v_now
  where key = p_key;

  return jsonb_build_object(
    'allowed', true,
    'resetIn', greatest(1, p_window_seconds - (v_now - v_row.first_seen))
  );
end;
$$;

revoke all on function public.chat_check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.chat_check_rate_limit(text, integer, integer) to service_role;
