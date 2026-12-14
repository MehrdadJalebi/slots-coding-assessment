import type { SlotGeometry } from './slots'

export const timeZones = ['UTC', 'Europe/Berlin'] as const
export type TimeZone = typeof timeZones[number]

const dayFormatters = new Map<TimeZone, Intl.DateTimeFormat>()
const clockFormatters = new Map<TimeZone, Intl.DateTimeFormat>()
for (const zone of timeZones) {
  dayFormatters.set(zone, new Intl.DateTimeFormat('sv-SE', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: zone,
  }))
  clockFormatters.set(zone, new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: zone,
  }))
}

export function dayKey(timestamp: number, zone: TimeZone = 'UTC'): string {
  return dayFormatters.get(zone)!.format(timestamp)
}

export function buildSchedule<T extends SlotGeometry>(slots: Iterable<T>, zone: TimeZone = 'UTC') {
  const days = new Set<string>()
  const rows = new Map<string, { start: number; end: number; cells: Map<string, T[]> }>()
  for (const slot of slots) {
    const day = dayKey(slot.start, zone)
    const endDay = dayKey(slot.end, zone)
    days.add(day)
    const daySpan = (Date.parse(endDay) - Date.parse(day)) / 86400000
    const clock = clockFormatters.get(zone)!
    const startClock = clock.format(slot.start) + '.' + new Date(slot.start).toISOString().slice(20, 23)
    const endClock = clock.format(slot.end) + '.' + new Date(slot.end).toISOString().slice(20, 23)
    const key = [startClock, String(daySpan), endClock].join('/')
    const row = rows.get(key) ?? { start: slot.start, end: slot.end, cells: new Map<string, T[]>() }
    const items = row.cells.get(day) ?? []
    items.push(slot)
    row.cells.set(day, items)
    rows.set(key, row)
  }
  return {
    days: [...days].sort(),
    rows: [...rows].sort(([a], [b]) => a.localeCompare(b)),
  }
}
