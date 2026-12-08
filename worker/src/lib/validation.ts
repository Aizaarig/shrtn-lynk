export interface ValidationResult {
  valid: boolean
  message: string
  value?: string
}

const MAX_URL_LENGTH = 2048
const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/
const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback'
])
const BLOCKED_TLDS = new Set(['local', 'internal', 'test', 'invalid', 'example'])

function fail(message: string): ValidationResult {
  return { valid: false, message }
}

function ok(value: string): ValidationResult {
  return { valid: true, message: '', value }
}

function isPrivateIpv4(hostname: string): boolean {
  const parts = hostname.split('.')
  if (parts.length !== 4) {
    return false
  }

  const octets = parts.map((part) => Number(part))
  if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
    return false
  }

  const [a, b] = octets
  if (a === 0 || a === 10 || a === 127 || a >= 224) {
    return true
  }
  if (a === 169 && b === 254) {
    return true
  }
  if (a === 172 && b >= 16 && b <= 31) {
    return true
  }
  if (a === 192 && b === 168) {
    return true
  }
  if (a === 100 && b >= 64 && b <= 127) {
    return true
  }
  if (a === 192 && b === 0) {
    return true
  }
  if (a === 198 && (b === 18 || b === 19)) {
    return true
  }

  return false
}

function isBlockedHostname(rawHostname: string): boolean {
  const hostname = rawHostname.toLowerCase().replace(/^\[|\]$/g, '')

  if (hostname.includes(':')) {
    return true
  }
  if (BLOCKED_HOSTNAMES.has(hostname)) {
    return true
  }
  if (hostname.length > 253) {
    return true
  }

  const labels = hostname.split('.')
  if (labels.length < 2) {
    return true
  }
  if (BLOCKED_TLDS.has(labels[labels.length - 1] ?? '')) {
    return true
  }
  if (labels.some((label) => !label || label.length > 63 || !/^[a-z0-9-]+$/.test(label) || label.startsWith('-') || label.endsWith('-'))) {
    return true
  }

  return isPrivateIpv4(hostname)
}

export function validateUrl(raw: unknown): ValidationResult {
  if (typeof raw !== 'string') {
    return fail('A URL string is required.')
  }

  const input = raw.trim()

  if (!input) {
    return fail('Enter the long URL you want to shorten.')
  }
  if (CONTROL_CHARACTERS.test(input)) {
    return fail('Remove hidden or control characters from the URL.')
  }
  if (input.length > MAX_URL_LENGTH) {
    return fail('URLs must be 2,048 characters or fewer.')
  }
  if (input.startsWith('//')) {
    return fail('Include https:// at the start of the URL.')
  }

  const schemeMatch = input.match(/^([a-zA-Z][a-zA-Z\d+.-]*):/)
  if (schemeMatch && !['http', 'https'].includes((schemeMatch[1] ?? '').toLowerCase())) {
    return fail('Only http:// and https:// URLs are supported.')
  }

  const candidate = schemeMatch ? input : `https://${input}`
  let parsed: URL

  try {
    parsed = new URL(candidate)
  } catch {
    return fail('That URL does not look valid. Include https:// if needed.')
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return fail('Only http:// and https:// URLs are supported.')
  }
  if (parsed.username || parsed.password) {
    return fail('URLs with embedded usernames or passwords are not allowed.')
  }
  if (!parsed.hostname || isBlockedHostname(parsed.hostname)) {
    return fail('Use a public http:// or https:// website URL.')
  }
  if (parsed.port && !((parsed.protocol === 'http:' && parsed.port === '80') || (parsed.protocol === 'https:' && parsed.port === '443'))) {
    return fail('Only standard web ports 80 and 443 are allowed.')
  }

  parsed.hostname = parsed.hostname.toLowerCase()
  return ok(parsed.toString())
}
