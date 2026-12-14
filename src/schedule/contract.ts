import { z } from 'zod'
import { categories, type Slot, type Update } from './slots'

const category = z.enum(categories)
const count = z.number().int().nonnegative()
const slotId = count
const slotSchema = z.object({
  id: slotId,
  start_time: z.string().datetime({ offset: true }),
  end_time: z.string().datetime({ offset: true }),
  category,
  capacity: z.object({ current_capacity: count, max_capacity: count.positive() }),
}).refine(slot => Date.parse(slot.end_time) > Date.parse(slot.start_time)
  && slot.capacity.current_capacity <= slot.capacity.max_capacity)

export const updateSchema: z.ZodType<Update> = z.object({ id: slotId, currentCapacity: count, category })

export function parseSnapshot(raw: unknown): Map<number, Slot> {
  const slots = z.array(slotSchema).parse(raw)
  const result = new Map<number, Slot>()
  for (const slot of slots) {
    if (result.has(slot.id)) throw new Error('Duplicate slot ID')
    result.set(slot.id, {
      id: slot.id, start: Date.parse(slot.start_time), end: Date.parse(slot.end_time),
      current: slot.capacity.current_capacity, max: slot.capacity.max_capacity, category: slot.category,
    })
  }
  return result
}

