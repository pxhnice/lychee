export function createEnum<T extends string>(
  keys: T[],
): Readonly<Record<T, T>> {
  return Object.freeze(
    keys.reduce((acc, key) => ({ ...acc, [key]: key }), {} as Record<T, T>),
  )
}
