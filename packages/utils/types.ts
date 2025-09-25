export const isString = (val: unknown): val is string => typeof val === 'string'

export const isFunction = (val: unknown): val is Function =>
  typeof val === 'function'

export const isObject = (val: unknown): val is Record<any, any> =>
  val !== null && typeof val === 'object'

export const isArray: typeof Array.isArray = Array.isArray
