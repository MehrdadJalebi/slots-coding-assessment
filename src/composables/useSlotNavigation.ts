import { computed, nextTick, onUnmounted, ref, watch, type Ref } from 'vue'
import type { Slot, SlotJump } from '../schedule/slots'

export function useSlotNavigation(slots: ReadonlyMap<number, Slot>, reveal: (slot: Slot) => void) {
  const selectedId = ref<number | null>(null)
  const details = computed(() => selectedId.value === null ? undefined : slots.get(selectedId.value))
  const jump = ref<SlotJump | null>(null)
  let trigger: HTMLButtonElement | undefined
  let jumpSequence = 0
  let jumpTimer: ReturnType<typeof setTimeout> | undefined

  function select(id: number, element: HTMLButtonElement) {
    trigger = element
    selectedId.value = id
  }

  function closeDetails() {
    selectedId.value = null
  }

  function restoreSlotFocus(fallback: Ref<HTMLElement | undefined>) {
    if (selectedId.value !== null) return
    if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    else fallback.value?.querySelector<HTMLElement>('.views button[aria-pressed="true"]')?.focus()
    trigger = undefined
  }

  async function jumpToSlot(id: number, root: Ref<HTMLElement | undefined>) {
    const targetSlot = slots.get(id)
    if (!targetSlot) return

    reveal(targetSlot)
    const sequence = ++jumpSequence
    jump.value = { id, sequence }
    clearTimeout(jumpTimer)
    jumpTimer = setTimeout(() => { jump.value = null }, 2200)

    await nextTick()
    if (jump.value?.sequence !== sequence) return
    const target = root.value?.querySelector<HTMLButtonElement>(`[data-slot-id="${id}"]`)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  watch(details, (slot, previous) => {
    if (!slot && previous && selectedId.value !== null) closeDetails()
  })
  onUnmounted(() => clearTimeout(jumpTimer))

  return { selectedId, details, jump, select, closeDetails, restoreSlotFocus, jumpToSlot }
}
