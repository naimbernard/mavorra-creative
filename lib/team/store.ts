import "server-only";

// ---------------------------------------------------------------------------
// TEAM STORE
// Tiny key/value layer for the team area (accounts, sessions' rate limits and
// board data). In production it uses either:
//   • Supabase: run supabase/team.sql once in the Supabase SQL Editor, then set
//     SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) in
//     Vercel. The Supabase Vercel integration sets these automatically.
//   • Upstash Redis: KV_REST_API_URL / KV_REST_API_TOKEN (or the
//     UPSTASH_REDIS_REST_* names), set by the Upstash Vercel integration.
// Without either, local development falls back to an in-memory store so the
// team pages still work end-to-end.
// ---------------------------------------------------------------------------

export class StoreNotConfiguredError extends Error {
  constructor() {
    super(
      "Team storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (after running supabase/team.sql), or add the Upstash Redis integration (KV_REST_API_URL and KV_REST_API_TOKEN)."
    );
  }
}

const restUrl = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const restToken = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

// Accepts the project URL with or without a trailing "/rest/v1/" and
// tolerates stray whitespace or quotes from copy and paste.
const clean = (v?: string) => v?.trim().replace(/^["']|["']$/g, "").trim() || undefined;
const supabaseUrl = clean(process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)
  ?.replace(/\/+$/, "")
  .replace(/\/rest\/v1$/i, "");
const supabaseKey = clean(process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY);

const useRedis = Boolean(restUrl && restToken);
const useSupabase = !useRedis && Boolean(supabaseUrl && supabaseKey);

const useMemory =
  !useRedis && !useSupabase
    ? process.env.NODE_ENV !== "production" || process.env.TEAM_STORE === "memory"
    : false;

export function isStoreConfigured() {
  return useRedis || useSupabase || useMemory;
}

/** Calls one of the team_kv_* functions created by supabase/team.sql. */
async function supabase<T = unknown>(fn: string, args: Record<string, Primitive>): Promise<T> {
  if (!supabaseUrl || !supabaseKey) throw new StoreNotConfiguredError();
  const headers: Record<string, string> = {
    apikey: supabaseKey,
    "Content-Type": "application/json",
  };
  // Legacy service_role keys are JWTs and also go in Authorization; the newer
  // sb_secret_ keys are sent in the apikey header only.
  if (supabaseKey.startsWith("eyJ")) headers.Authorization = `Bearer ${supabaseKey}`;
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers,
    body: JSON.stringify(args),
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${fn} failed: ${res.status} ${text.slice(0, 300)}`);
  return (text ? JSON.parse(text) : null) as T;
}

type SupabaseRow = { value: string; version: number };

async function supabaseGet(key: string): Promise<SupabaseRow | null> {
  const rows = await supabase<SupabaseRow[] | SupabaseRow | null>("team_kv_get", { p_key: key });
  return Array.isArray(rows) ? rows[0] ?? null : rows;
}

type Primitive = string | number;

async function redis<T = unknown>(command: Primitive[]): Promise<T> {
  if (!restUrl || !restToken) throw new StoreNotConfiguredError();
  const res = await fetch(restUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${restToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const data = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || data.error) throw new Error(`Redis ${command[0]} failed: ${data.error ?? res.status}`);
  return data.result as T;
}

// In-memory fallback (development only). Kept on globalThis so it survives
// hot reloads.
const memory: Map<string, { value: string; expires?: number }> =
  ((globalThis as Record<string, unknown>).__mavorraTeamStore as Map<
    string,
    { value: string; expires?: number }
  >) ?? new Map();
(globalThis as Record<string, unknown>).__mavorraTeamStore = memory;

function memGet(key: string) {
  const entry = memory.get(key);
  if (!entry) return null;
  if (entry.expires && entry.expires < Date.now()) {
    memory.delete(key);
    return null;
  }
  return entry.value;
}

function assertConfigured() {
  if (!isStoreConfigured()) throw new StoreNotConfiguredError();
}

export async function getJSON<T>(key: string): Promise<T | null> {
  assertConfigured();
  const raw = useMemory
    ? memGet(key)
    : useSupabase
      ? (await supabaseGet(key))?.value ?? null
      : await redis<string | null>(["GET", key]);
  return raw ? (JSON.parse(raw) as T) : null;
}

/** Sets `key` only if it doesn't exist yet. Returns true when it was set. */
export async function setJSONIfAbsent(key: string, value: unknown): Promise<boolean> {
  assertConfigured();
  const raw = JSON.stringify(value);
  if (useMemory) {
    if (memGet(key) !== null) return false;
    memory.set(key, { value: raw });
    return true;
  }
  if (useSupabase) {
    return (await supabase<boolean>("team_kv_set_if_absent", { p_key: key, p_value: raw })) === true;
  }
  return (await redis<string | null>(["SET", key, raw, "NX"])) === "OK";
}

/**
 * Saves `value` under `key` only if the stored version still equals
 * `expectedVersion` (0 = never saved), then bumps the version. Atomic in
 * Redis via a small Lua script. Returns false on a version conflict.
 */
export async function setJSONIfVersion(
  key: string,
  expectedVersion: number,
  value: unknown
): Promise<boolean> {
  assertConfigured();
  const raw = JSON.stringify(value);
  const versionKey = `${key}:version`;
  if (useMemory) {
    const current = Number(memGet(versionKey) ?? 0);
    if (current !== expectedVersion) return false;
    memory.set(key, { value: raw });
    memory.set(versionKey, { value: String(current + 1) });
    return true;
  }
  if (useSupabase) {
    return (
      (await supabase<boolean>("team_kv_set_if_version", {
        p_key: key,
        p_expected: expectedVersion,
        p_value: raw,
      })) === true
    );
  }
  const script = `
    local current = tonumber(redis.call('GET', KEYS[2]) or '0')
    if current ~= tonumber(ARGV[1]) then return 0 end
    redis.call('SET', KEYS[1], ARGV[2])
    redis.call('SET', KEYS[2], current + 1)
    return 1`;
  return (await redis<number>(["EVAL", script, 2, key, versionKey, expectedVersion, raw])) === 1;
}

export async function getVersion(key: string): Promise<number> {
  assertConfigured();
  if (useSupabase) return Number((await supabaseGet(key))?.version ?? 0);
  const versionKey = `${key}:version`;
  const raw = useMemory ? memGet(versionKey) : await redis<string | null>(["GET", versionKey]);
  return Number(raw ?? 0);
}

/** Increments a counter that expires `ttlSeconds` after its first hit. */
export async function hit(key: string, ttlSeconds: number): Promise<number> {
  assertConfigured();
  if (useMemory) {
    const count = Number(memGet(key) ?? 0) + 1;
    const existing = memory.get(key);
    memory.set(key, {
      value: String(count),
      expires: existing?.expires ?? Date.now() + ttlSeconds * 1000,
    });
    return count;
  }
  if (useSupabase) {
    return Number(await supabase<number>("team_kv_hit", { p_key: key, p_ttl: ttlSeconds }));
  }
  const count = await redis<number>(["INCR", key]);
  if (count === 1) await redis(["EXPIRE", key, ttlSeconds]);
  return count;
}

export async function del(key: string) {
  assertConfigured();
  if (useMemory) memory.delete(key);
  else if (useSupabase) await supabase("team_kv_del", { p_key: key });
  else await redis(["DEL", key]);
}
