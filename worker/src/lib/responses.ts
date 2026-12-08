import type { Env } from '../types'

function applySecurityHeaders(headers: Headers): void {
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  headers.set('Referrer-Policy', 'no-referrer')
  headers.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'")
}

function applyCorsHeaders(headers: Headers, request: Request, env: Env): void {
  const origin = request.headers.get('Origin')
  const allowedOrigins = (env.FRONTEND_ORIGIN || '')
    .split(',')
    .map((value) => value.trim().replace(/\/+$/, ''))
    .filter(Boolean)

  if (origin && allowedOrigins.includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin)
  }

  headers.set('Vary', 'Origin')
  headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  headers.set('Access-Control-Allow-Headers', 'Content-Type')
  headers.set('Access-Control-Max-Age', '86400')
}

function createHeaders(request: Request, env: Env, withCors: boolean): Headers {
  const headers = new Headers()
  applySecurityHeaders(headers)

  if (withCors) {
    applyCorsHeaders(headers, request, env)
  }

  return headers
}

export function jsonResponse(data: unknown, status: number, request: Request, env: Env): Response {
  const headers = createHeaders(request, env, true)
  headers.set('Content-Type', 'application/json; charset=utf-8')
  headers.set('Cache-Control', 'no-store')

  return new Response(JSON.stringify(data), { status, headers })
}

export function errorResponse(message: string, status: number, request: Request, env: Env): Response {
  return jsonResponse({ error: message }, status, request, env)
}

export function textResponse(message: string, status: number, request: Request, env: Env): Response {
  const headers = createHeaders(request, env, false)
  headers.set('Content-Type', 'text/plain; charset=utf-8')
  headers.set('Cache-Control', 'no-store')

  return new Response(message, { status, headers })
}

export function redirectResponse(location: string): Response {
  const headers = new Headers()
  applySecurityHeaders(headers)
  headers.set('Location', location)
  headers.set('Cache-Control', 'no-store')

  return new Response(null, { status: 302, headers })
}

export function optionsResponse(request: Request, env: Env): Response {
  const headers = createHeaders(request, env, true)
  return new Response(null, { status: 204, headers })
}
