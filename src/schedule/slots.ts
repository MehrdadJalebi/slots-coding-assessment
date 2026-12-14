export const categories = ['green', 'yellow', 'red'] as const
export type Category = typeof categories[number]
export type Slot = { id: number; start: number; end: number; current: number; max: number; category: Category }
export type SlotGeometry = Pick<Slot, 'id' | 'start' | 'end'>
export type SlotChange = { slot: Slot; previous: Slot; at: number }
export type StreamStatus = 'connecting' | 'live' | 'reconnecting' | 'offline'
export type ScheduleView = 'day' | 'week'
export type SlotJump = { id: number; sequence: number }

export type Update = Pick<Slot, 'id' | 'category'> & { currentCapacity: number }

export function applyUpdate(slots: Map<number, Slot>, update: Update): boolean {
  const slot = slots.get(update.id)
  if (!slot || update.currentCapacity > slot.max) return false
  if (slot.current === update.currentCapacity && slot.category === update.category) return true
  slots.set(slot.id, { ...slot, current: update.currentCapacity, category: update.category })
  return true
}

