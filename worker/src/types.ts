import type { D1Database } from '@cloudflare/workers-types'

export interface Env {
  DB: D1Database
  SHORT_BASE_URL?: string
  FRONTEND_ORIGIN?: string
  ABUSE_HASH_SECRET?: string
}

export interface LinkRecord {
  id: number
  code: string
  original_url: string
  created_at: string
  click_count: number
}

export interface LinkResponse {
  code: string
  shortUrl: string
  originalUrl: string
  createdAt: string
  clickCount: number
}
