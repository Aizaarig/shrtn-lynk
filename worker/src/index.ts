import type { ExecutionContext } from '@cloudflare/workers-types'
import { errorResponse, jsonResponse, optionsResponse } from './lib/responses'
import { createLink, getLinkStats } from './routes/links'
import { redirectByCode } from './routes/redirect'
import type { Env } from './types'

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    try {
      const url = new URL(request.url)

      if (request.method === 'OPTIONS') {
        return optionsResponse(request, env)
      }

      if (url.pathname === '/health' && request.method === 'GET') {
        return jsonResponse({ service: 'shrtn-lynk-api', status: 'ok' }, 200, request, env)
      }

      if (url.pathname === '/' && request.method === 'GET') {
        return jsonResponse({ service: 'SHRTN LYNK API', status: 'ok' }, 200, request, env)
      }

      if (url.pathname === '/api/links' && request.method === 'POST') {
        return createLink(request, env, ctx)
      }

      const statsMatch = url.pathname.match(/^\/api\/links\/([^/]+)$/)
      if (statsMatch && request.method === 'GET') {
        return getLinkStats(statsMatch[1] ?? '', request, env)
      }

      if (url.pathname.startsWith('/api/')) {
        return errorResponse('Not found.', 404, request, env)
      }

      const redirectMatch = url.pathname.match(/^\/([^/]+)$/)
      if (redirectMatch && request.method === 'GET') {
        return redirectByCode(redirectMatch[1] ?? '', request, env)
      }

      return errorResponse('Not found.', 404, request, env)
    } catch (error) {
      console.error(error)
      return errorResponse('Internal server error.', 500, request, env)
    }
  }
}
