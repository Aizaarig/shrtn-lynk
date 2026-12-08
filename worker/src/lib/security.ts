import type { ExecutionContext } from '@cloudflare/workers-types'
import type { Env } from '../types'

const WINDOW_SECONDS = 600
const MAX_REQUESTS_PER_WINDOW = 10
const LOCAL_SECRET = 'shrtn-lynk-local-development-secret'

function getClientIp(request: Request): string {
  const cfConnectingIp = request.headers.get('CF-Connecting-IP')
  if (cfConnectingIp) {
    return cfConnectingIp.trim()
  }

  const forwarded = request.headers.get('X-Forwarded-For')
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown'
  }

  return request.headers.get('X-Real-IP')?.trim() || 'unknown'
}

async function hashValue(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value))
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function allowShortenRequest(request: Request, env: Env, ctx: ExecutionContext): Promise<boolean> {
  const secret = env.ABUSE_HASH_SECRET || LOCAL_SECRET
  const ipHash = await hashValue(getClientIp(request), secret)
  const windowStart = Math.floor(Math.floor(Date.now() / 1000) / WINDOW_SECONDS)
  const bucketKey = `create:${ipHash}`

  const current = await env.DB.prepare(
    'SELECT count FROM rate_limits WHERE bucket_key = ? AND window_start = ?'
  )
    .bind(bucketKey, windowStart)
    .first<{ count: number }>()

  if ((current?.count ?? 0) >= MAX_REQUESTS_PER_WINDOW) {
    return false
  }

  await env.DB.prepare(
    `INSERT INTO rate_limits (bucket_key, window_start, count)
     VALUES (?, ?, 1)
     ON CONFLICT(bucket_key, window_start) DO UPDATE SET count = count + 1`
  )
    .bind(bucketKey, windowStart)
    .run()

  ctx.waitUntil(
    env.DB.prepare('DELETE FROM rate_limits WHERE window_start < ?')
      .bind(windowStart - 1)
      .run()
  )

  return true
}
