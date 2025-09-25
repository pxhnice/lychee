import Sortable from 'sortablejs'
import type { SortableEvent, SortableOptions } from 'sortablejs'
import {
  createContainer,
  type PickSortableOptions,
  LycheeInstance,
} from './lychee'
import { Extension } from './extension'
import { _emit, ChangeEventEnum } from './events'
import { isString } from '@lychee/utils'

export const CTX = Symbol('__ly_ctx')

interface DragEvent
  extends Pick<
    SortableOptions,
    'onStart' | 'onAdd' | 'onEnd' | 'onRemove' | 'onClone'
  > {}

interface WrapperSortable extends Sortable {
  [CTX]: () => LycheeInstance
}

const getProp = (el: HTMLElement, key: string) => {
  if (!el || !key) return
  return el.getAttribute(key)
}

const getClassName = (name?: string) => {
  if (!name) return ''
  return name.startsWith('.') ? name.split('.')[1] : ''
}

export let currentExtansion: Extension | null = null

function useSortable(selector: HTMLElement | string, options: SortableOptions) {
  const el = isString(selector) ? createContainer(selector) : selector
  return new Sortable(el, options)
}

function getCurrentExtension(ctx: WrapperSortable, evt: HTMLElement) {
  let { config } = ctx[CTX]()
  let { dragTag, extensions } = config
  const dragTagName = getProp(evt, dragTag)
  currentExtansion =
    (extensions && extensions.find(ext => ext.name === dragTagName)) ?? null
}

function insertTemplate(
  parentEl: HTMLElement,
  temp: HTMLElement,
  newIndex = 0,
) {
  const targetChildren = Array.from(parentEl.children)
  if (targetChildren[newIndex] && temp) {
    parentEl.insertBefore(temp, targetChildren[newIndex])
  } else {
    parentEl.appendChild(temp)
  }
}

function replaceTemplate(evt: SortableEvent) {
  const { to, newIndex } = evt
  let toolbarEl = currentExtansion?.toolbarEl
  let template = currentExtansion?.element

  if (template) {
    if (toolbarEl) {
      let slot = toolbarEl.querySelector('slot')
      if (slot) {
        let slotParent = slot.parentElement
        if (slotParent) {
          slotParent.removeChild(slot)
          slotParent.appendChild(template)
        }
        insertTemplate(to, toolbarEl, newIndex)
      }
    } else {
      insertTemplate(to, template, newIndex)
    }
  }
}

function baseEventHandler(): DragEvent {
  return {
    onStart(this: WrapperSortable, evt) {
      getCurrentExtension(this, evt.item)
    },

    onAdd(this: WrapperSortable, evt) {
      let defaultItem = evt.item
      defaultItem.remove()
      if (currentExtansion && !currentExtansion.isMounted) {
        currentExtansion.mount()
      }
      replaceTemplate(evt)
    },

    onEnd(this: WrapperSortable, evt) {
      if (currentExtansion) {
        _emit(ChangeEventEnum.change, { el: evt, target: currentExtansion })
      }
    },

    onClone(this: WrapperSortable, evt) {
      getCurrentExtension(this, evt.item)
    },

    onRemove(this: WrapperSortable, evt) {
      _emit(ChangeEventEnum.remove, { el: evt, target: currentExtansion })
    },
  }
}

export function createDrag(el: HTMLElement, options: PickSortableOptions) {
  return useSortable(el, {
    ...options,
    ...baseEventHandler(),
  }) as WrapperSortable
}
