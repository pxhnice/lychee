export class LycheeError extends Error {
  constructor(m: string) {
    super(m)
    this.name = 'LycheeError'
  }
}

export function throwError(s: string, m: string) {
  throw new LycheeError(`[${s}] ${m}`)
}
