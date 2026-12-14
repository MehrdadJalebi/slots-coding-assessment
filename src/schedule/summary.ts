import { dayKey, type TimeZone } from './calendar'
import type { Category, Slot } from './slots'

export function summarizeDays(slots: Iterable<Slot>, zone: TimeZone, changes: ReadonlyMap<number, number>) {
  const days = new Map<string, { free: number; booked: number; max: number; changed: boolean }>()
  for (const slot of slots) {
    const key = dayKey(slot.start, zone)
    const stats = days.get(key) ?? { free: 0, booked: 0, max: 0, changed: false }
    stats.free += slot.max - slot.current
    stats.booked += slot.current
    stats.max += slot.max
    stats.changed ||= changes.has(slot.id)
    days.set(key, stats)
  }
  return days
}

export function slotsForDay(slots: Iterable<Slot>, day: string, zone: TimeZone, category: Category | '') {
  return [...slots]
    .filter(slot => dayKey(slot.start, zone) === day && (!category || slot.category === category))
    .sort((a, b) => a.start - b.start)
}
