import { parseSnapshot } from './schedule/contract'

import { apiOrigin } from './config'

function endpoint(path: string) {
  if (!apiOrigin) throw new Error('Invalid VITE_API_BASE_URL')
  return new URL(path, apiOrigin)
}

export async function fetchSlots(signal: AbortSignal) {
  const response = await fetch(endpoint('/timeSlots'), { signal, cache: 'no-store' })
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return parseSnapshot(await response.json())
}

export function openStream() {
  return new EventSource(endpoint('/sse'))
}
