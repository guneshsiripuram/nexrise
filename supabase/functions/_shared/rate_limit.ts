// Distributed rate limiting for NexRise Edge Functions.
//
// Supabase Edge Runtime has NO built-in distributed KV store (Deno.Kv is not
// available), and the officially documented Upstash Redis integration is a
// third-party dependency we cannot add without approval. Instead we rate-limit
// with the project's own Postgres database through the `consume_rate_limit`
// SECURITY DEFINER RPC (see supabase/migrations/004_rate_limits.sql — DRAFT,
// NOT applied). The RPC serializes per-actor checks with an advisory lock, so
// it is correct across any number of concurrent edge instances.
//
// Security posture: FAIL CLOSED. If the RPC is missing or errors (e.g. the
// migration has not been applied yet), the write is rejected. Deployment order
// must be: apply migration 004 first, then deploy the functions.

export type RateLimitResult = { ok: boolean; message: string | null }

const DEFAULT_WINDOW_SECONDS = 600
const DEFAULT_MAX_REQUESTS = 20

export async function consumeRateLimit(
  supabase: { rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: { message?: string } | null }> },
  actor: string,
  windowSeconds = DEFAULT_WINDOW_SECONDS,
  maxRequests = DEFAULT_MAX_REQUESTS,
): Promise<RateLimitResult> {
  if (!actor || actor === 'unknown') {
    return { ok: false, message: 'Request could not be attributed to a rate limit key.' }
  }
  const { data, error } = await supabase.rpc('consume_rate_limit', {
    p_actor: actor,
    p_window_seconds: windowSeconds,
    p_max_requests: maxRequests,
  })
  if (error) {
    console.error(`[rate_limit] consume_rate_limit RPC failed for actor ${actor}:`, error.message)
    return { ok: false, message: 'We could not verify request limits right now. Please try again shortly.' }
  }
  if (data === false) {
    return { ok: false, message: 'Too many requests. Please wait a moment and try again.' }
  }
  return { ok: true, message: null }
}
