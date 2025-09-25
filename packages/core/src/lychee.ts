import { emits } from './extension'
import type { GroupOptions } from 'sortablejs'
import { Extension } from './extension'
import { widget } from './widget'
import { Emits } from './emits'
import { _on, _clear, OnFunctionType } from './events'
import { createDrag, currentExtansion, CTX } from './drag'
import { throwError } from '@lychee/utils'

/** extends SortableOptions */
export interface Config {
  sort?: boolean
  delay?: number
  disabled?: boolean
  animation?: number
  group?: GroupOptions | string
  handle?: string
  dragTag?: string
  draggable?: string
  preventOnFilter?: boolean
  dataIdAttr?: string
  ghostClass?: string
  chosenClass?: string
  dragClass?: string
  rootProps?: Record<string, any>
  extensions?: Extension[]
}

export interface LycheeInstance {
  root: HTMLElement
  config: OConfig
  emits: Emits<any>
  version: string
  getData: () => void
  getWidget: () => Extension | null
  destroy: () => void
  on: OnFunctionType
}

export interface AppContext {
  root: HTMLElement
  ctx: LycheeInstance
  options: Config
  widgetList: any[]
}

export const version: string = __VERSION__

function pickConfig(config: Config) {
  const { disabled, dragTag = 'drag-tag', extensions = [] } = config

  return {
    disabled,
    dragTag,
    extensions,
  }
}

function pickSortableOptions(config: Config) {
  const {
    sort = true,
    delay = 100,
    group,
    disabled,
    animation = 100,
    preventOnFilter = true,
    dataIdAttr = 'id',
    handle = '.draggable',
    draggable,
    ghostClass,
    chosenClass,
    dragClass,
  } = config

  return {
    sort,
    delay,
    group,
    disabled,
    animation,
    preventOnFilter,
    dataIdAttr,
    handle,
    draggable,
    ghostClass,
    chosenClass,
    dragClass,
  }
}

export type PickConfig = ReturnType<typeof pickConfig>
export type PickSortableOptions = ReturnType<typeof pickSortableOptions>
export type OConfig = PickConfig & PickSortableOptions

export function createContainer(selector: string) {
  const container = document.getElementById(selector) as HTMLElement
  if (!container) {
    throwError(
      'Lychee',
      `Container element not found for selector: ${selector}`,
    )
  }
  return container
}

function createAppContext(): AppContext {
  return {
    root: null as any,
    options: Object.create(null),
    ctx: null as any,
    widgetList: [],
  }
}

export function Lychee(selector: string, config: Config) {
  const root = createContainer(selector)

  const _sortableOptions = pickSortableOptions(config)
  const _config = pickConfig(config)

  const context = createAppContext()
  let _sortable = createDrag(root, _sortableOptions)

  const ctx: LycheeInstance = (context.ctx = {
    root,
    get config() {
      return { ..._config, ..._sortableOptions }
    },
    emits,
    version,

    on: _on,

    getWidget() {
      return currentExtansion
    },

    getData() {
      return widget
    },

    destroy() {
      _sortable.destroy()
      _clear()
    },
  })

  _sortable[CTX] = () => {
    return ctx
  }

  return ctx
}
