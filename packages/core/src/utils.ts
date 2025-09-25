import { warn } from './warning'
import { isArray, isString } from '@lychee/utils'

export function createFunction<F extends (...args: any[]) => any>(
  context: any = null,
  body: string,
  args: string[] = [],
  options?: {
    allowedGlobals?: string[]
    useStrict?: boolean
  },
) {
  const { allowedGlobals = [], useStrict = true } = options || {}

  if (!isArray(args)) {
    if (__DEV__) {
      warn('args', 'The parameter args must be an array of strings')
    }
  }

  if (!isString(body)) {
    if (__DEV__) {
      warn('body', 'The body must be a string')
    }
  }

  const validArgName = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/
  args.forEach(arg => {
    if (!validArgName.test(arg)) {
      if (__DEV__) {
        warn(`[${arg}]`, 'Invalid parameter name')
      }
    }
  })

  let funBody = ''
  if (useStrict) funBody += '"use strict";\n'

  if (allowedGlobals.length > 1) {
    let globals = allowedGlobals
      .map(g => `const ${g} = globalThis[${g}];`)
      .join('\n')
    funBody += globals + '\n'
  } else if (useStrict) {
    funBody += 'const globalThis = undefined;\n'
  }
  funBody += body

  try {
    const fun = new Function(...args, funBody) as F
    return function (...callArgs: Parameters<F>): ReturnType<F> {
      return fun.apply(context, callArgs)
    } as unknown as F
  } catch (error) {
    warn(error as Error)
  }
}

export type PrivateFunParams = typeof createFunction
