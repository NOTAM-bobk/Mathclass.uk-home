-- Remembers which chat browser owners unlocked the /0311/ code by sending
-- a message with it, so those owners can claim the admin display name.
create table if not exists public.chat_bypass_unlocks (
  owner_hash text primary key,
  ip_hash text not null default '',
  created_at timestamptz not null default now()
);

alter table public.chat_bypass_unlocks enable row level security;

revoke all on table public.chat_bypass_unlocks from public, anon, authenticated;
grant select, insert, update, delete on table public.chat_bypass_unlocks to service_role;
