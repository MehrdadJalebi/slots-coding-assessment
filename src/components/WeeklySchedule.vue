<script setup lang="ts">
import { computed } from 'vue'
import { buildSchedule, type TimeZone } from '../schedule/calendar'
import type { Category, Slot, SlotGeometry, SlotJump } from '../schedule/slots'
import type { Text } from '../presentation'
import SlotButton from './SlotButton.vue'

const props = defineProps<{
  geometry: Map<number, SlotGeometry>; slots: Map<number, Slot>; category: Category | '';
  changes: ReadonlyMap<number, number>; jump: SlotJump | null; zone: TimeZone; selected: number | null; dateLabel: (day: string) => string;
  range: (slot: SlotGeometry | Pick<SlotGeometry, 'start' | 'end'>) => string; t: Text
}>()
const emit = defineEmits<{ select: [id: number, element: HTMLButtonElement] }>()

function selectSlot(id: number, element: HTMLButtonElement) {
  emit('select', id, element)
}
const schedule = computed(() => buildSchedule(props.geometry.values(), props.zone))
const rows = computed(() => schedule.value.rows.flatMap(([key, row]) => {
  const cells = schedule.value.days.map(day => {
    const items: Slot[] = []
    for (const { id } of row.cells.get(day) ?? []) {
      const slot = props.slots.get(id)
      if (slot && (!props.category || slot.category === props.category)) items.push(slot)
    }
    return { day, items }
  })
  if (props.category && !cells.some(cell => cell.items.length)) return []
  return [{ key, start: row.start, end: row.end, cells }]
}))
</script>

<template>
  <p v-if="!rows.length">{{ t('noMatch') }}</p>
  <v-table
    v-else
    class="table-wrap"
    tabindex="0"
    role="region"
    :aria-label="t('weekly')"
    :style="{ '--week-width': `${10 + schedule.days.length * 11}rem` }"
  >
    <colgroup>
      <col class="week-time-col" />
      <col v-for="day in schedule.days" :key="day" />
    </colgroup>
    <thead>
      <tr>
        <th scope="col">{{ t('time') }}</th>
        <th v-for="day in schedule.days" :key="day" scope="col">{{ dateLabel(day) }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.key">
        <th scope="row">{{ range(row) }}</th>
        <td v-for="cell in row.cells" :key="cell.day">
          <SlotButton
            v-for="slot in cell.items"
            :key="slot.id"
            :item="slot"
            :change="changes.get(slot.id)"
            :jump="jump?.id === slot.id ? jump.sequence : undefined"
            :selected="selected === slot.id"
            :t="t"
            @select="selectSlot"
          />
          <span v-if="!cell.items.length" :aria-label="t('noSlot')">–</span>
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<style scoped src="./WeeklySchedule.css"></style>
