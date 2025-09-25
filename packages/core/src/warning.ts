import { isString, LycheeError } from '@lychee/utils'

export function warn(err: Error): void
export function warn(s: string): void
export function warn(s: string, m: string): void
export function warn(s: string | Error, m?: string) {
  if (process.env.NODE_ENV !== 'production') {
    if (isString(s) && !m) {
      console.warn(s)
    } else {
      const error: Error = isString(s) ? new LycheeError(`[${s}] ${m}`) : s
      console.warn(error)
    }
  }
}
