import { validateUrl } from '~/utils/validation'

export interface ShortLink {
  code: string
  shortUrl: string
  originalUrl: string
  createdAt: string
  clickCount: number
}

export interface ShortenInput {
  url: string
}

export type ShortenOutcome =
  | { ok: true, link: ShortLink }
  | { ok: false, error: string }

function failed(error: string): ShortenOutcome {
  return { ok: false, error }
}

function getErrorMessage(error: unknown): string {
  const maybeError = error as {
    data?: { error?: string }
    message?: string
    statusCode?: number
  }

  if (maybeError.statusCode === 429) {
    return 'Too many requests. Please try again shortly.'
  }
  if (maybeError.data?.error) {
    return maybeError.data.error
  }
  if (maybeError.message && !/fetch/i.test(maybeError.message)) {
    return maybeError.message
  }

  return 'Could not create a short link. Check that the Worker is running locally.'
}

export function useShortener() {
  const config = useRuntimeConfig()

  async function shorten(input: ShortenInput): Promise<ShortenOutcome> {
    const urlCheck = validateUrl(input.url)
    if (!urlCheck.valid || !urlCheck.value) {
      return failed(urlCheck.message)
    }

    const apiBase = String(config.public.apiBase || 'http://localhost:8787').replace(/\/+$/, '')

    try {
      const link = await $fetch<ShortLink>(`${apiBase}/api/links`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: {
          url: urlCheck.value
        }
      })

      return { ok: true, link }
    } catch (error) {
      return failed(getErrorMessage(error))
    }
  }

  return {
    shorten
  }
}
