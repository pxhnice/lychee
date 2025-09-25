import { Extension } from './extension'

type WidgetList = Array<Record<string, any>>
export interface Widgets {
  list?: WidgetList
  [key: string]: any
}

let widgetList: WidgetList = []
export const widget: Widgets = {}

export function addWidget(ext: Extension) {
  widgetList.push(ext.getOptions())
}

export function removeWidget(index: number) {
  widgetList.splice(index, 1)
}
