import { isValidCode } from '../lib/code'
import { redirectResponse, textResponse } from '../lib/responses'
import type { Env, LinkRecord } from '../types'

export async function redirectByCode(codeParam: string, request: Request, env: Env): Promise<Response> {
  const code = codeParam.toLowerCase()

  if (!isValidCode(code)) {
    return textResponse('Short link not found.', 404, request, env)
  }

  const record = await env.DB.prepare(
    'SELECT id, code, original_url, created_at, click_count FROM links WHERE code = ?'
  )
    .bind(code)
    .first<LinkRecord>()

  if (!record) {
    return textResponse('Short link not found.', 404, request, env)
  }

  await env.DB.prepare('UPDATE links SET click_count = click_count + 1 WHERE id = ?')
    .bind(record.id)
    .run()

  return redirectResponse(record.original_url)
}
