-- ---------------------------------------------------------------------------
-- Mavorra team area storage (team login accounts + boards)
--
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- It's safe to run again.
--
-- Only the website's server can read or write this table: Row Level Security
-- is on with no policies, and the functions can only be called with the
-- secret/service role key, which never leaves the server.
-- ---------------------------------------------------------------------------

create table if not exists public.team_kv (
  key        text primary key,
  value      text not null,
  version    integer not null default 0,
  expires_at timestamptz
);

alter table public.team_kv enable row level security;
revoke all on table public.team_kv from anon, authenticated;

-- Read one key (ignores expired rows).
create or replace function public.team_kv_get(p_key text)
returns table (value text, version integer)
language sql
security definer
set search_path = public
as $$
  select t.value, t.version
  from public.team_kv t
  where t.key = p_key
    and (t.expires_at is null or t.expires_at > now());
$$;

-- Set a key only if it doesn't exist yet. Returns true when it was set.
create or replace function public.team_kv_set_if_absent(p_key text, p_value text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.team_kv where key = p_key and expires_at is not null and expires_at <= now();
  insert into public.team_kv (key, value) values (p_key, p_value)
  on conflict (key) do nothing;
  return found;
end;
$$;

-- Save only if the stored version still equals p_expected (0 = never saved),
-- then bump the version. Returns false on a version conflict.
create or replace function public.team_kv_set_if_version(p_key text, p_expected integer, p_value text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_expected = 0 then
    insert into public.team_kv (key, value, version) values (p_key, p_value, 1)
    on conflict (key) do nothing;
    return found;
  end if;
  update public.team_kv
     set value = p_value, version = version + 1
   where key = p_key and version = p_expected;
  return found;
end;
$$;

-- Increment a counter that expires p_ttl seconds after its first hit.
create or replace function public.team_kv_hit(p_key text, p_ttl integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  result integer;
begin
  insert into public.team_kv as t (key, value, expires_at)
  values (p_key, '1', now() + make_interval(secs => p_ttl))
  on conflict (key) do update
     set value = case when t.expires_at is not null and t.expires_at <= now()
                      then '1' else (t.value::integer + 1)::text end,
         expires_at = case when t.expires_at is not null and t.expires_at <= now()
                      then now() + make_interval(secs => p_ttl) else t.expires_at end
  returning value::integer into result;
  -- Tidy up old rate-limit counters now and then.
  if random() < 0.02 then
    delete from public.team_kv where expires_at is not null and expires_at <= now();
  end if;
  return result;
end;
$$;

create or replace function public.team_kv_del(p_key text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.team_kv where key = p_key;
$$;

revoke execute on function public.team_kv_get(text) from public, anon, authenticated;
revoke execute on function public.team_kv_set_if_absent(text, text) from public, anon, authenticated;
revoke execute on function public.team_kv_set_if_version(text, integer, text) from public, anon, authenticated;
revoke execute on function public.team_kv_hit(text, integer) from public, anon, authenticated;
revoke execute on function public.team_kv_del(text) from public, anon, authenticated;
grant execute on function public.team_kv_get(text) to service_role;
grant execute on function public.team_kv_set_if_absent(text, text) to service_role;
grant execute on function public.team_kv_set_if_version(text, integer, text) to service_role;
grant execute on function public.team_kv_hit(text, integer) to service_role;
grant execute on function public.team_kv_del(text) to service_role;
