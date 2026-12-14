// @vitest-environment jsdom
import { createApp, defineComponent, h, nextTick } from 'vue'
import { expect, it, vi } from 'vitest'
import fixture from './fixture.json'
import { useLiveSlots } from '../src/composables/useLiveSlots'

class MockStream {
  static CLOSED = 2
  static current: MockStream
  readyState = 0
  onopen?: () => void
  onerror?: () => void
  onmessage?: (event: { data: string }) => void
  close = vi.fn()
  constructor() { MockStream.current = this }
}

function mountLiveSlots() {
  let resolveSnapshot!: (response: Response) => void
  const fetchMock = vi.fn(() => new Promise<Response>(resolve => { resolveSnapshot = resolve }))
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('EventSource', MockStream)
  let live!: ReturnType<typeof useLiveSlots>
  const app = createApp(defineComponent({
    setup() { live = useLiveSlots(); return () => h('div') },
  }))
  app.mount(document.createElement('div'))
  MockStream.current.onopen?.()
  return {
    live,
    send(id: number, currentCapacity: number) {
      MockStream.current.onmessage?.({ data: JSON.stringify({ id, currentCapacity, category: 'yellow' }) })
    },
    async load() {
      resolveSnapshot(Response.json(fixture))
      await vi.waitFor(() => expect(live.hasSnapshot.value).toBe(true))
    },
    dispose() {
      app.unmount()
      vi.unstubAllGlobals()
    },
  }
}

it('coalesces buffered updates and reports the last arrival across slots', async () => {
  const session = mountLiveSlots()
  try {
    session.send(1, 21)
    session.send(2, 22)
    session.send(1, 23)
    expect(session.live.slots.size).toBe(0)
    await session.load()
    expect(session.live.slots.get(1)?.current).toBe(23)
    expect(session.live.slots.get(2)?.current).toBe(22)
    expect(session.live.lastChange.value?.slot.id).toBe(1)
    expect(session.live.lastChange.value?.slot.current).toBe(23)
  } finally {
    session.dispose()
  }
})

it.each([
  { id: 9999, capacity: 20 },
  { id: 2, capacity: 51 },
])('reports an unapplied buffered frame for slot $id', async ({ id, capacity }) => {
  const session = mountLiveSlots()
  try {
    session.send(id, capacity)
    session.send(1, 21)
    await session.load()
    expect(session.live.status.value).toBe('live')
    expect(session.live.mayHaveMissedUpdates.value).toBe(false)
    expect(session.live.hasUnappliedUpdates.value).toBe(true)
    expect(session.live.slots.size).toBe(50)
    expect(session.live.slots.get(1)?.current).toBe(21)
    expect(session.live.lastChange.value?.slot.id).toBe(1)
  } finally {
    session.dispose()
  }
})

it.each([
  { name: 'malformed JSON', data: '{' },
  { name: 'schema mismatch', data: '{"id":1,"currentCapacity":"21","category":"yellow"}' },
])('warns about $name without stopping the stream', async ({ data }) => {
  const session = mountLiveSlots()
  try {
    await session.load()
    const previous = session.live.slots.get(1)
    MockStream.current.onmessage?.({ data })
    expect(session.live.slots.get(1)).toBe(previous)
    expect(session.live.lastChange.value).toBeNull()
    expect(session.live.hasUnappliedUpdates.value).toBe(true)
    expect(session.live.status.value).toBe('live')

    session.send(1, 21)
    expect(session.live.slots.get(1)?.current).toBe(21)
    expect(session.live.hasUnappliedUpdates.value).toBe(true)
  } finally {
    session.dispose()
  }
})

it('preserves observed values after invalid frames and continues consuming updates', async () => {
  const session = mountLiveSlots()
  try {
    await session.load()
    session.send(1, 21)
    const previous = session.live.lastChange.value
    expect(session.live.mayHaveMissedUpdates.value).toBe(false)
    session.send(9999, 20)
    session.send(1, 51)
    expect(session.live.slots.size).toBe(50)
    expect(session.live.slots.get(1)?.current).toBe(21)
    expect(session.live.lastChange.value).toBe(previous)
    expect(session.live.mayHaveMissedUpdates.value).toBe(false)
    expect(session.live.hasUnappliedUpdates.value).toBe(true)
    expect(session.live.status.value).toBe('live')
    session.send(1, 24)
    expect(session.live.slots.get(1)?.current).toBe(24)
  } finally {
    session.dispose()
  }
})

it('preserves observed slot state when the stream reconnects without loading the baseline again', async () => {
  const waiters: Array<(response: Response) => void> = []
  const fetchMock = vi.fn(() =>
    new Promise<Response>(resolve => waiters.push(resolve)))
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('EventSource', MockStream)
  let live!: ReturnType<typeof useLiveSlots>
  const app = createApp(defineComponent({
    setup() { live = useLiveSlots(); return () => h('div', String(live.slots.get(1)?.current)) },
  }))
  const root = document.createElement('div')
  app.mount(root)
  try {
    const stream = MockStream.current
    stream.onopen?.()
    stream.onmessage?.({ data: JSON.stringify({ id: 1, currentCapacity: 21, category: 'yellow' }) })
    waiters.shift()!(Response.json(fixture))
    await vi.waitFor(() => expect(live.slots.size).toBe(50))
    await nextTick()
    expect(root.textContent).toBe('21')

    expect(live.lastChange.value?.slot.current).toBe(21)
    const lastChange = live.lastChange.value
    stream.onmessage?.({ data: JSON.stringify({ id: 1, currentCapacity: 21, category: 'yellow' }) })
    expect(live.lastChange.value).toBe(lastChange)
    stream.onerror?.()
    expect(live.status.value).toBe('reconnecting')
    stream.onopen?.()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(live.mayHaveMissedUpdates.value).toBe(true)
    stream.readyState = MockStream.CLOSED
    stream.onerror?.()
    live.reconnectStream()
    expect(stream.close).toHaveBeenCalledOnce()
    const reconnected = MockStream.current
    reconnected.onopen?.()
    live.retryInitialLoad()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(live.slots.get(1)?.current).toBe(21)
    expect(live.slots.get(1)?.category).toBe('yellow')
    reconnected.onmessage?.({ data: JSON.stringify({ id: 1, currentCapacity: 18, category: 'yellow' }) })
    expect(live.slots.get(1)?.current).toBe(18)
    expect(live.mayHaveMissedUpdates.value).toBe(true)
  } finally {
    app.unmount()
    expect(MockStream.current.close).toHaveBeenCalledOnce()
    vi.unstubAllGlobals()
  }
})
