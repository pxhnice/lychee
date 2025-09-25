import { createEmits } from './emits'
import { createFunction } from './utils'
import { isFunction, isObject, throwError } from '@lychee/utils'

export interface Options {
  classNames?: string[] | string
  styles?: Record<string, string>
  events?: Record<string, string>
  [key: string]: any
}

export interface ExtensionCreate {
  name?: string
  options?: Options
  defaultBindingEvent?: Boolean
  props?: Record<string, any>
  setOptions?: () => Record<string, any>
  onCreated?: (this: Extension) => void
  onMounted?: (this: Extension) => void
  toolbar?: (this: Extension) => string
  render?: (this: Extension) => string
  destroy?: () => void
  [key: string]: any
}

export const emits = createEmits()

export class ExtensionEmit {
  private deps: Map<string, any> = new Map()

  subscribe(emitName: string, callback: (...args: any[]) => void) {
    emits.on(emitName, callback)
    this.deps.set(emitName, callback)
  }

  publish(emitName: string) {
    emits.emit(emitName)
  }

  unsubscribe(emitName: string, callback: (...args: any[]) => void) {
    if (this.deps.has(emitName)) {
      emits.off(emitName, callback)
      this.deps.delete(emitName)
    }
  }

  clear() {
    // Clear all registered emits
    for (const [emitName, callback] of this.deps.entries()) {
      emits.off(emitName, callback)
    }
    this.deps.clear()
  }
}

function createElementContainer(content: string) {
  const div = document.createElement('div')
  div.innerHTML = content

  return div.firstElementChild as HTMLElement
}

export class Extension {
  private _element: HTMLElement | null = null

  private _toolbarEl: HTMLElement | null = null

  public name?: string

  public emit: ExtensionEmit = new ExtensionEmit()

  public props: Record<string, any> = {}

  private _config: ExtensionCreate = {}

  private _events: Record<string, any> = {}

  private _eventListeners: Map<string, EventListener> = new Map()

  private options: Options = {}

  public isMounted: boolean

  constructor(options: ExtensionCreate) {
    this.isMounted = false

    let {
      name,
      options: widgetOptions,
      defaultBindingEvent = true,
      setOptions,
      onCreated,
    } = options

    this._config = {
      ...options,
      defaultBindingEvent,
    }

    this.name = name

    this.options = {
      name,
      ...widgetOptions,
      ...(setOptions ? setOptions() : {}),
    }

    if (defaultBindingEvent) {
      this._events = this.processEvents(this.options.events || {})
    }

    if (isFunction(onCreated)) {
      onCreated.call(this)
    }
  }

  static create<T extends ExtensionCreate>(
    options: T,
  ): Extension & Omit<T, keyof ExtensionCreate> {
    return new Extension(options) as Extension & Omit<T, keyof ExtensionCreate>
  }

  get element() {
    return this._element
  }

  set element(el: HTMLElement | null) {
    this._element = el
  }

  get toolbarEl() {
    return this._toolbarEl
  }

  set toolbarEl(el: HTMLElement | null) {
    this._toolbarEl = el
  }

  config(options: Record<string, any>) {
    this.options = { ...this.options, ...options }
  }

  getOptions() {
    return { ...this.options }
  }

  getProps() {
    return { ...this.props }
  }

  setProps(props: Record<string, any>) {
    if (isObject(props)) {
      this.props = { ...this.props, ...props }
    }
  }

  private processEvents(options: Record<string, string>) {
    const processed: Record<string, any> = { ...options }
    Object.keys(processed).forEach(key => {
      if (key.startsWith('on') && typeof processed[key] === 'string') {
        try {
          const funBody = `return (${processed[key]}).bind(this);`
          const func = createFunction(this, funBody)
          processed[key] = func && func()
        } catch (error) {
          throwError('Extension', `Error processing event "${key}": ${error}`)
        }
      }
    })
    return processed
  }

  private bindEvents() {
    const { events } = this.getOptions()
    const { defaultBindingEvent } = this._config
    if (!this.element && !events && !defaultBindingEvent) return
    Object.keys(this._events).forEach(key => {
      if (key.startsWith('on') && isFunction(this._events[key])) {
        const eventName = key.slice(2).toLowerCase()
        const handler = (e: Event) => {
          this._events[key].call(this, e)
        }
        this.element?.addEventListener(eventName, handler)
        this._eventListeners.set(eventName, handler)
      }
    })
  }

  private removeEvents() {
    if (this.element) {
      for (const [eventName, handler] of this._eventListeners.entries()) {
        this.element.removeEventListener(eventName, handler)
      }
    }
  }

  mount() {
    const { onMounted, render, toolbar } = this._config
    if (isFunction(render)) {
      this.element = createElementContainer(render.call(this))
    }
    if (isFunction(toolbar)) {
      this.toolbarEl = createElementContainer(toolbar.call(this))
    }
    if (this.element) {
      this.bindEvents()
    }

    if (isFunction(onMounted)) {
      this.isMounted = true
      onMounted.call(this)
    }

    return { el: this.element, toolbarEl: this.toolbarEl }
  }

  destroy() {
    this.isMounted = false

    const { destroy } = this._config
    if (isFunction(destroy)) {
      destroy.call(this)
    }

    this.removeEvents()

    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element)
      this.element = null
    }

    this._eventListeners.clear()
  }
}
