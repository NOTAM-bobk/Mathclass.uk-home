-- Keyset pagination for the chat log.
--
-- The Edge Function asks for one page older than the given (created_at, id)
-- cursor. Ordering by time then id means two messages with the same timestamp
-- never get skipped or repeated across pages. Only the service role may call
-- this function; the chat tables stay closed to anon and authenticated.

create or replace function public.chat_messages_before(
  p_limit integer,
  p_before_at timestamptz default null,
  p_before_id uuid default null
)
returns table (
  id uuid,
  created_at timestamptz,
  author text,
  text text,
  image_url text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select m.id, m.created_at, m.author, m.text, m.image_url
  from public.chat_messages m
  where p_before_at is null
     or m.created_at < p_before_at
     or (m.created_at = p_before_at and m.id < p_before_id)
  order by m.created_at desc, m.id desc
  limit least(greatest(coalesce(p_limit, 101), 1), 101);
$$;

revoke all on function public.chat_messages_before(integer, timestamptz, uuid) from public, anon, authenticated;
grant execute on function public.chat_messages_before(integer, timestamptz, uuid) to service_role;

notify pgrst, 'reload schema';
