import { describe, expect, it } from 'vitest'
import { slotsForDay, summarizeDays } from '../src/schedule/summary'
import type { Slot } from '../src/schedule/slots'

const first = Date.parse('2024-12-02T22:30:00Z')
const second = Date.parse('2024-12-02T23:30:00Z')
const slots: Slot[] = [
  { id: 2, start: second, end: second + 3600000, current: 8, max: 10, category: 'red' },
  { id: 1, start: first, end: first + 3600000, current: 1, max: 5, category: 'green' },
]

describe('schedule summary and filtering', () => {
  it('uses the displayed timezone when grouping availability and highlights', () => {
    const days = summarizeDays(slots, 'Europe/Berlin', new Map([[2, 1]]))
    expect(days.get('2024-12-02')).toEqual({ free: 4, booked: 1, max: 5, changed: false })
    expect(days.get('2024-12-03')).toEqual({ free: 2, booked: 8, max: 10, changed: true })
  })

  it('sorts a day by start time and can filter it by category', () => {
    expect(slotsForDay(slots, '2024-12-02', 'UTC', '').map(slot => slot.id)).toEqual([1, 2])
    expect(slotsForDay(slots, '2024-12-02', 'UTC', 'red').map(slot => slot.id)).toEqual([2])
  })
})
