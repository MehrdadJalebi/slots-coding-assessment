import { describe, expect, it } from 'vitest'
import fixture from './fixture.json'
import { applyUpdate } from '../src/schedule/slots'
import { buildSchedule } from '../src/schedule/calendar'
import { parseSnapshot, updateSchema } from '../src/schedule/contract'

describe('the API contract and schedule', () => {
  it('projects the supplied 50 slots into five days and ten rows', () => {
    const slots = parseSnapshot(fixture)
    const result = buildSchedule([...slots.values()].reverse())
    expect(result.days).toEqual(['2024-12-02', '2024-12-03', '2024-12-04', '2024-12-05', '2024-12-06'])
    expect(result.rows).toHaveLength(10)
    expect(result.rows[0][1].cells.get(result.days[0])?.[0].id).toBe(1)
  })
  it('updates the target, rejects invalid capacity and preserves other slots', () => {
    const slots = parseSnapshot(fixture)
    const unchanged = slots.get(2)
    expect(applyUpdate(slots, { id: 1, currentCapacity: 21, category: 'yellow' })).toBe(true)
    expect(slots.get(1)?.current).toBe(21)
    expect(slots.get(2)).toBe(unchanged)
    expect(applyUpdate(slots, { id: 1, currentCapacity: 51, category: 'red' })).toBe(false)
    expect(updateSchema.safeParse({ id: 1, currentCapacity: -3, category: 'yellow' }).success).toBe(false)
  })
  it('keeps intervals with identical start times and distinct end times separate', () => {
    const first = parseSnapshot(fixture).get(1)!
    expect(buildSchedule([first, { ...first, id: 100, end: first.end + 60000 }]).rows).toHaveLength(2)
  })
  it('rejects duplicate IDs and invalid timestamps', () => {
    expect(() => parseSnapshot([fixture[0], fixture[0]])).toThrow()
    expect(() => parseSnapshot([{ ...fixture[0], start_time: 'yesterday' }])).toThrow()
  })
})

it('uses the selected IANA timezone for dates at midnight', () => {
  const start = Date.parse('2024-12-02T23:30:00Z')
  const slot = { id: 1, start, end: start + 3600000 }
  expect(buildSchedule([slot], 'UTC').days).toEqual(['2024-12-02'])
  expect(buildSchedule([slot], 'Europe/Berlin').days).toEqual(['2024-12-03'])
})
