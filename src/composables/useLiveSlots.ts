import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { apiOrigin } from '../config'
import { fetchSlots, openStream } from '../api'
import { applyUpdate, type Slot, type SlotChange, type SlotGeometry, type StreamStatus, type Update } from '../schedule/slots'
import { updateSchema } from '../schedule/contract'

export function useLiveSlots() {
  const slots = reactive(new Map<number, Slot>())
  const geometry = reactive(new Map<number, SlotGeometry>())
  const syncedAt = ref<number | null>(null)
  const mayHaveMissedUpdates = ref(true)
  const hasUnappliedUpdates = ref(false)
  const status = ref<StreamStatus>('connecting')
  const hasSnapshot = ref(false)
  const error = ref('')
  const refreshing = ref(false)
  const lastChange = ref<SlotChange | null>(null)
  let stream: EventSource | undefined
  let request: AbortController | undefined
  let buffer: Map<number, Update> | undefined
  let stopped = false
  let connectionInterrupted = false

  function recordChange(previous: Slot, slot: Slot) {
    lastChange.value = { previous, slot, at: Date.now() }
  }

  async function loadInitialSlots() {
    if (stopped || request || hasSnapshot.value) return
    const active = new AbortController()
    request = active
    buffer = new Map()
    refreshing.value = true
    error.value = ''
    const timeout = setTimeout(() => active.abort(), 10000)
    try {
      const snapshot = await fetchSlots(active.signal)
      if (stopped) return
      for (const update of buffer.values()) {
        const previous = snapshot.get(update.id)
        if (!applyUpdate(snapshot, update)) {
          hasUnappliedUpdates.value = true
          continue
        }
        const slot = snapshot.get(update.id)
        if (previous && slot && previous !== slot) recordChange(previous, slot)
      }
      for (const [id, slot] of snapshot) {
        geometry.set(id, { id, start: slot.start, end: slot.end })
        slots.set(id, slot)
      }
      hasSnapshot.value = true
      syncedAt.value = Date.now()
      if (!connectionInterrupted && status.value === 'live') mayHaveMissedUpdates.value = false
    } catch {
      if (!stopped) {
        error.value = 'refreshFailed'
        mayHaveMissedUpdates.value = true
      }
    } finally {
      clearTimeout(timeout)
      request = undefined
      buffer = undefined
      refreshing.value = false
    }
  }

  function connect() {
    stream?.close()
    mayHaveMissedUpdates.value = true
    status.value = 'connecting'
    try {
      const source = openStream()
      stream = source
      source.onopen = () => {
        if (stopped || stream !== source) return
        status.value = 'live'
        if (!connectionInterrupted && hasSnapshot.value && !error.value) mayHaveMissedUpdates.value = false
      }
      source.onerror = () => {
        if (stopped || stream !== source) return
        connectionInterrupted = true
        mayHaveMissedUpdates.value = true
        status.value = source.readyState === EventSource.CLOSED ? 'offline' : 'reconnecting'
      }
      source.onmessage = event => {
        if (stopped || stream !== source) return
        let payload: unknown
        try {
          payload = JSON.parse(event.data)
        } catch {
          hasUnappliedUpdates.value = true
          return
        }
        const result = updateSchema.safeParse(payload)
        if (!result.success) {
          hasUnappliedUpdates.value = true
          return
        }
        const update = result.data

        if (buffer) {
          // Keep coalesced updates in the order of their latest arrival.
          buffer.delete(update.id)
          if (buffer.size < 10000) buffer.set(update.id, update)
          else hasUnappliedUpdates.value = true
          return
        }
        if (!hasSnapshot.value) return

        const before = slots.get(update.id)
        if (!applyUpdate(slots, update)) {
          hasUnappliedUpdates.value = true
          return
        }
        const slot = slots.get(update.id)
        if (before && slot && before !== slot) recordChange(before, slot)
      }
    } catch {
      status.value = 'offline'
    }
  }

  function reconnectStream() {
    if (!stopped && apiOrigin && status.value === 'offline') connect()
  }

  function retryInitialLoad() {
    if (hasSnapshot.value) return
    reconnectStream()
    void loadInitialSlots()
  }

  onMounted(() => {
    if (!apiOrigin) {
      status.value = 'offline'
      error.value = 'invalidConfig'
      return
    }
    connect()
    void loadInitialSlots()
  })
  onUnmounted(() => {
    stopped = true
    stream?.close()
    request?.abort()
  })
  return { slots, geometry, syncedAt, mayHaveMissedUpdates, hasUnappliedUpdates, status, hasSnapshot, error, refreshing, lastChange, reconnectStream, retryInitialLoad }
}
