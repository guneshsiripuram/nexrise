// Shared HTTP helpers for NexRise Edge Functions.
// Pure web-standard globals only (Request/Response/JSON) so the same
// module is usable from Deno (Supabase Edge Runtime) and Node (tests).
//
// CORS policy: only the production frontend origin and the localhost dev
// origins are allowed to call the functions from a browser. Requests with a
// non-allowlisted Origin header are rejected (403) before any work happens.
// Non-browser callers (no Origin header, e.g. server-side monitors and the
// offline probes) remain allowed; they still need a valid JWT at the gateway
// (verify_jwt = true in supabase/functions/config.toml) and pass rate limits.

export const ALLOWED_ORIGINS: ReadonlySet<string> = new Set([
  'https://nexrise-phi.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

// Returns the Origin value if it is allowlisted, otherwise null.
export function allowedOrigin(request: Request): string | null {
  const origin = request.headers.get('origin')
  if (!origin) return null
  return ALLOWED_ORIGINS.has(origin) ? origin : null
}

export function corsHeaders(request: Request | undefined): Record<string, string> {
  const origin = request ? allowedOrigin(request) : null
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  }
  if (origin) headers['Access-Control-Allow-Origin'] = origin
  return headers
}

// Reject any actual request whose browser Origin is not allowlisted.
export function rejectDisallowedOrigin(request: Request): Response | null {
  const origin = request.headers.get('origin')
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return json({ error: { code: 'ORIGIN_NOT_ALLOWED', message: 'Origin is not allowed.' } }, 403, request)
  }
  return null
}

export function handlePreflight(request: Request): Response | null {
  if (request.method !== 'OPTIONS') return null
  const origin = request.headers.get('origin')
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return new Response(null, { status: 403, headers: corsHeaders(request) })
  }
  return new Response(null, { status: 204, headers: corsHeaders(request) })
}

export function json(data: unknown, status = 200, request?: Request): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(request) },
  })
}

export function ok(data: unknown, request?: Request): Response {
  return json(data, 200, request)
}

// Stable error envelope consumed by src/lib/functionResult.js:
//   { error: { code, message } }
// Machine-readable codes: VALIDATION_FAILED, DUPLICATE_EMAIL, RATE_LIMITED,
// UNKNOWN_CANDIDATE, RESUME_INVALID, SAVE_FAILED, INVALID_JSON, INTERNAL,
// ORIGIN_NOT_ALLOWED, SERVER_NOT_CONFIGURED.
export function fail(code: string, message: string, status = 400, request?: Request): Response {
  return json({ error: { code, message } }, status, request)
}

export function clientIp(request: Request): string {
  const real = request.headers.get('x-real-ip')
  if (real) return real.trim()
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return 'unknown'
}

export function failIfUnconfigured(url: string | undefined, key: string | undefined, request?: Request): Response | null {
  if (!url || !key) {
    return fail('SERVER_NOT_CONFIGURED', 'Server is not configured.', 500, request)
  }
  return null
}
