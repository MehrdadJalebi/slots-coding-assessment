<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { dayKey, type TimeZone } from '../schedule/calendar'
import { categories, type Category, type ScheduleView, type Slot, type SlotGeometry } from '../schedule/slots'
import { slotsForDay, summarizeDays } from '../schedule/summary'
import { useSlotNavigation } from '../composables/useSlotNavigation'
import type { ScheduleFormatting } from '../composables/useScheduleFormatting'
import WeeklySchedule from './WeeklySchedule.vue'
import DailySchedule from './DailySchedule.vue'
import SlotDetails from './SlotDetails.vue'
import DayNavigation from './DayNavigation.vue'

const props = defineProps<{
  slots: Map<number, Slot>; geometry: Map<number, SlotGeometry>; changes: ReadonlyMap<number, number>
  zone: TimeZone; formatting: ScheduleFormatting
}>()
const { t, dateLabel, range } = props.formatting
const category = ref<Category | ''>('')
const view = ref<ScheduleView>('day')
const selectedDay = ref('')
const scheduleRoot = ref<HTMLElement>()
const scheduleControls = ref<HTMLElement>()

const days = computed(() => [...new Set(
  [...props.geometry.values()].map(slot => dayKey(slot.start, props.zone)),
)].sort())
const agenda = computed(() => slotsForDay(props.slots.values(), selectedDay.value, props.zone, category.value))
const dayStats = computed(() => summarizeDays(props.slots.values(), props.zone, props.changes))
const activeStats = computed(() => dayStats.value.get(selectedDay.value))
const navigationDays = computed(() => days.value.map(key => ({
  key, label: dateLabel(key), free: dayStats.value.get(key)?.free ?? 0,
  changed: dayStats.value.get(key)?.changed ?? false,
})))
const categoryOptions = computed(() => [
  { title: t('all'), value: '' },
  ...categories.map(value => ({ title: t(value), value })),
])

watch(days, values => {
  if (!values.includes(selectedDay.value)) selectedDay.value = values[0] ?? ''
}, { immediate: true })

const { selectedId, details, jump, select, closeDetails, restoreSlotFocus, jumpToSlot } =
  useSlotNavigation(props.slots, slot => {
    if (category.value && category.value !== slot.category) category.value = ''
    if (view.value === 'day') selectedDay.value = dayKey(slot.start, props.zone)
  })

function formatWeeklyRange(slot: Pick<Slot, 'start' | 'end'>) {
  return range(slot, true)
}

function restoreFocus() { restoreSlotFocus(scheduleControls) }

defineExpose({ jumpToSlot: (id: number) => jumpToSlot(id, scheduleRoot) })
</script>

<template>
  <div class="schedule-area">
    <div class="section-bar">
      <div>
        <h2 id="schedule-heading">
          {{ view === 'week' ? t('weekly') : selectedDay && dateLabel(selectedDay) }}
        </h2>
        <p class="schedule-summary">
          <template v-if="view === 'day' && activeStats">
            {{ activeStats.booked }}/{{ activeStats.max }} {{ t('booked') }} ·
            {{ activeStats.free }} {{ t('free') }}
          </template>
        </p>
      </div>
      <div ref="scheduleControls" class="controls schedule-controls">
        <v-select
          v-model="category"
          :items="categoryOptions"
          :label="t('show')"
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-btn-toggle
          v-model="view"
          mandatory
          color="primary"
          variant="outlined"
          class="views"
          role="group"
          :aria-label="t('view')"
        >
          <v-btn value="day" :aria-pressed="view === 'day'">{{ t('day') }}</v-btn>
          <v-btn value="week" :aria-pressed="view === 'week'">{{ t('week') }}</v-btn>
        </v-btn-toggle>
      </div>
    </div>
    <div class="schedule-layout" :class="{ 'has-navigation': view === 'day' }">
      <DayNavigation v-if="view === 'day'" v-model="selectedDay" :days="navigationDays" :t="t" />
      <section ref="scheduleRoot" class="schedule-main" aria-labelledby="schedule-heading">
        <WeeklySchedule
          v-if="view === 'week'"
          :geometry="geometry"
          :slots="slots"
          :category="category"
          :zone="zone"
          :changes="changes"
          :jump="jump"
          :selected="selectedId"
          :date-label="dateLabel"
          :range="formatWeeklyRange"
          :t="t"
          @select="select"
        />
        <DailySchedule
          v-else
          :items="agenda"
          :selected="selectedId"
          :range="range"
          :changes="changes"
          :jump="jump"
          :t="t"
          @select="select"
        />
        <SlotDetails
          :item="details"
          :title="details ? dateLabel(dayKey(details.start, zone)) + ' · ' + range(details) : ''"
          :t="t"
          @close="closeDetails"
          @closed="restoreFocus"
        />
      </section>
    </div>
  </div>
</template>

<style scoped src="./ScheduleBoard.css"></style>
