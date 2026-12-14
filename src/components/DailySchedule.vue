<script setup lang="ts">
import type { Slot, SlotJump } from '../schedule/slots'
import type { Text } from '../presentation'
import StatusBadge from './StatusBadge.vue'
defineProps<{
  items: Slot[]; selected: number | null; changes: ReadonlyMap<number, number>;
  jump: SlotJump | null; range: (slot: Slot) => string; t: Text
}>()
defineEmits<{ select: [id: number, element: HTMLButtonElement] }>()
</script>

<template>
  <p v-if="!items.length" class="empty">{{ t('noMatch') }}</p>
  <v-card v-else tag="section" variant="flat" rounded="xl" class="day-panel">
    <div class="day-row day-labels" aria-hidden="true">
      <span>{{ t('time') }}</span><span>{{ t('capacity') }}</span>
      <span>{{ t('booked') }}</span><span>{{ t('free') }}</span
      ><span>{{ t('slotStatus') }}</span>
    </div>
    <ul class="agenda">
      <li v-for="slot in items" :key="slot.id">
        <v-sheet
          tag="button"
          type="button"
          class="slot day-row"
          :data-jump="jump?.id === slot.id ? jump.sequence : undefined"
          :data-slot-id="slot.id"
          :data-category="slot.category"
          :aria-pressed="selected === slot.id"
          @click="$emit('select', slot.id, $event.currentTarget as HTMLButtonElement)"
        >
          <span
            v-if="changes.has(slot.id)"
            :key="changes.get(slot.id)"
            class="change-flash"
            aria-hidden="true"
          ></span>
          <span
            v-if="jump?.id === slot.id"
            :key="'jump-' + jump.sequence"
            class="change-flash jump-flash"
            aria-hidden="true"
          ></span>
          <strong class="row-time">{{ range(slot) }}</strong>
          <v-progress-linear
            class="row-progress"
            :model-value="(slot.current / slot.max) * 100"
            :aria-label="t('capacity')"
            rounded
            :height="7"
          />
          <span class="row-booked"
            >{{ slot.current }}<span class="row-max">/{{ slot.max }}</span>
            <span class="sr-only">{{ t('booked') }}</span></span
          >
          <span class="row-free">{{ slot.max - slot.current }} {{ t('free') }}</span>
          <StatusBadge :category="slot.category" :t="t" />
        </v-sheet>
      </li>
    </ul>
  </v-card>
</template>

<style scoped src="./DailySchedule.css"></style>
