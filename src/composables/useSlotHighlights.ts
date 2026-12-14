import { onUnmounted, reactive, watch, type Ref } from 'vue'
import type { SlotChange } from '../schedule/slots'

const highlightDuration = 2200

export function useSlotHighlights(lastChange: Readonly<Ref<SlotChange | null>>) {
  const changes = reactive(new Map<number, number>())
  const timers = new Map<number, ReturnType<typeof setTimeout>>()
  let sequence = 0

  watch(lastChange, change => {
    if (!change) return
    const { id } = change.slot
    changes.set(id, ++sequence)
    clearTimeout(timers.get(id))
    timers.set(id, setTimeout(() => {
      changes.delete(id)
      timers.delete(id)
    }, highlightDuration))
  }, { flush: 'sync' })

  onUnmounted(() => {
    for (const timer of timers.values()) clearTimeout(timer)
  })

  return changes
}
