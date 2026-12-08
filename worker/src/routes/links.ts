import type { ExecutionContext } from '@cloudflare/workers-types'
import { generateCode, isValidCode } from '../lib/code'
import { allowShortenRequest } from '../lib/security'
import { errorResponse, jsonResponse } from '../lib/responses'
import { validateUrl } from '../lib/validation'
import type { Env, LinkRecord, LinkResponse } from '../types'

const MAX_BODY_SIZE = 16_384
const MAX_CODE_ATTEMPTS = 5

function shortBase(request: Request, env: Env): string {
  const configured = env.SHORT_BASE_URL?.trim()
  return (configured || new URL(request.url).origin).replace(/\/+$/, '')
}

function toLinkResponse(record: LinkRecord, request: Request, env: Env): LinkResponse {
  return {
    code: record.code,
    shortUrl: `${shortBase(request, env)}/${record.code}`,
    originalUrl: record.original_url,
    createdAt: record.created_at,
    clickCount: record.click_count
  }
}

function isUniqueCodeError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return message.includes('UNIQUE constraint failed') || message.includes('UNIQUE constraint')
}

export async function createLink(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const allowed = await allowShortenRequest(request, env, ctx)
  if (!allowed) {
    return errorResponse('Too many requests. Try again shortly.', 429, request, env)
  }

  const contentType = request.headers.get('Content-Type') || ''
  if (!contentType.toLowerCase().includes('application/json')) {
    return errorResponse('Content-Type must be application/json.', 415, request, env)
  }

  const declaredLength = Number(request.headers.get('Content-Length') || 0)
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_SIZE) {
    return errorResponse('Request body is too large.', 413, request, env)
  }

  const rawBody = await request.text()
  if (rawBody.length > MAX_BODY_SIZE) {
    return errorResponse('Request body is too large.', 413, request, env)
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    return errorResponse('Invalid JSON body.', 400, request, env)
  }

  const urlCheck = validateUrl((body as { url?: unknown } | null)?.url)
  if (!urlCheck.valid || !urlCheck.value) {
    return errorResponse(urlCheck.message, 400, request, env)
  }

  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const code = generateCode()
    const createdAt = new Date().toISOString()

    try {
      await env.DB.prepare(
        'INSERT INTO links (code, original_url, created_at, click_count) VALUES (?, ?, ?, 0)'
      )
        .bind(code, urlCheck.value, createdAt)
        .run()

      return jsonResponse({
        code,
        shortUrl: `${shortBase(request, env)}/${code}`,
        originalUrl: urlCheck.value,
        createdAt,
        clickCount: 0
      }, 201, request, env)
    } catch (error) {
      if (isUniqueCodeError(error)) {
        continue
      }

      throw error
    }
  }

  return errorResponse('Could not generate a unique short code. Try again.', 409, request, env)
}

export async function getLinkStats(codeParam: string, request: Request, env: Env): Promise<Response> {
  const code = codeParam.toLowerCase()

  if (!isValidCode(code)) {
    return errorResponse('Short link not found.', 404, request, env)
  }

  const record = await env.DB.prepare(
    'SELECT id, code, original_url, created_at, click_count FROM links WHERE code = ?'
  )
    .bind(code)
    .first<LinkRecord>()

  if (!record) {
    return errorResponse('Short link not found.', 404, request, env)
  }

  return jsonResponse(toLinkResponse(record, request, env), 200, request, env)
}
