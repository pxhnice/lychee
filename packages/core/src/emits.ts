export class Emits<M extends Record<string, any>> {
  private deps: {
    [K in keyof M]?: Array<(...arg: M[K]) => void>
  } = {}

  on<K extends keyof M>(event: K, callback: (...args: M[K]) => void) {
    if (!this.deps[event]) {
      this.deps[event] = []
    }
    this.deps[event]!.push(callback)
  }

  emit<K extends keyof M>(event: K, ...args: M[K]) {
    if (!this.deps[event]) return

    this.deps[event]!.forEach(cb => {
      cb(...args)
    })
  }

  off<K extends keyof M>(event: K, callback: (...args: M[K]) => void) {
    if (!this.deps[event]) return

    this.deps[event] = this.deps[event]!.filter(cb => cb !== callback)
  }

  clear<K extends keyof M>(event?: K) {
    if (event) {
      this.deps[event] = []
    } else {
      this.deps = {}
    }
  }
}

export function createEmits() {
  return new Emits()
}
