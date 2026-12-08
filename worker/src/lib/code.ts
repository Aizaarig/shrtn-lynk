const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
const CODE_LENGTH = 6
const CODE_PATTERN = /^[a-z0-9]{6}$/

export function isValidCode(code: string): boolean {
  return CODE_PATTERN.test(code.toLowerCase())
}

export function generateCode(): string {
  const cutoff = 256 - (256 % CODE_ALPHABET.length)
  const bytes = new Uint8Array(CODE_LENGTH * 2)
  let code = ''

  while (code.length < CODE_LENGTH) {
    crypto.getRandomValues(bytes)

    for (const byte of bytes) {
      if (byte >= cutoff) {
        continue
      }

      code += CODE_ALPHABET[byte % CODE_ALPHABET.length] ?? ''

      if (code.length === CODE_LENGTH) {
        break
      }
    }
  }

  return code
}
