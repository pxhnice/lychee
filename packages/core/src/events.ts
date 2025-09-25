import { createEmits } from './emits'
import { Extension } from './extension'
import { SortableEvent } from 'sortablejs'
import { createEnum } from '@lychee/utils'

type EventParamsMap = {
  change: { el: SortableEvent; target: Extension | null }
  remove: { el: SortableEvent; target: Extension | null }
  error: {}
}
export type ChangeEvent = keyof EventParamsMap

export const ChangeEventEnum = createEnum<ChangeEvent>(
  Object.keys({} as EventParamsMap) as ChangeEvent[],
)

export const _privateEmits = createEmits()

export function _on<E extends ChangeEvent>(
  event: E,
  callback: (params: EventParamsMap[E]) => void,
) {
  _privateEmits.on(ChangeEventEnum[event], callback)
}

export function _emit<E extends ChangeEvent>(
  event: E,
  params: EventParamsMap[E],
) {
  _privateEmits.emit(ChangeEventEnum[event], params)
}

export function _off<E extends ChangeEvent>(
  event: E,
  callback: (params: EventParamsMap[E]) => void,
) {
  _privateEmits.off(ChangeEventEnum[event], callback)
}

export function _clear<E extends ChangeEvent>(event?: E) {
  _privateEmits.clear(event)
}

export type OnFunctionType = typeof _on
