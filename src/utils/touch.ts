import type { CommonEvent, ITouchEvent } from "@tarojs/components"

/** Taro 把 View 的触摸回调标为 CommonEventFunction, 运行时事件仍是触摸事件 */
export function touchEventOf(event: CommonEvent): ITouchEvent {
  return event as ITouchEvent
}
